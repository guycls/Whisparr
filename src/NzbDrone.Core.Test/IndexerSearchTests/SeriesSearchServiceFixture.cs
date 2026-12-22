using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using FizzWare.NBuilder;
using FluentAssertions;
using Moq;
using NUnit.Framework;
using NzbDrone.Core.Configuration;
using NzbDrone.Core.Datastore;
using NzbDrone.Core.DecisionEngine;
using NzbDrone.Core.Download;
using NzbDrone.Core.IndexerSearch;
using NzbDrone.Core.Messaging.Commands;
using NzbDrone.Core.Profiles.Qualities;
using NzbDrone.Core.Test.Framework;
using NzbDrone.Core.Tv;

namespace NzbDrone.Core.Test.IndexerSearchTests
{
    [TestFixture]
    public class SeriesSearchServiceFixture : CoreTest<SeriesSearchService>
    {
        private Series _series;

        [SetUp]
        public void Setup()
        {
            _series = new Series
                      {
                          Id = 1,
                          Title = "Title",
                          Seasons = new List<Season>(),
                          QualityProfile = new LazyLoaded<QualityProfile>(Builder<QualityProfile>.CreateNew().With(q => q.UpgradeAllowed = true).Build())
                      };

            Mocker.GetMock<ICommandProgressReporter>();

            Mocker.GetMock<ISeriesService>()
                  .Setup(s => s.GetSeries(It.IsAny<int>()))
                  .Returns(_series);

            Mocker.GetMock<IEpisodeService>()
                  .Setup(s => s.GetEpisodeBySeries(_series.Id))
                  .Returns(new List<Episode>());

            Mocker.GetMock<IConfigService>()
                  .SetupGet(s => s.MonitoredSearchMode)
                  .Returns(MonitoredSearchMode.IndividualScenes);

            Mocker.GetMock<ISearchForReleases>()
                  .Setup(s => s.EpisodeSearch(It.IsAny<Episode>(), true, false, null, null))
                  .Returns(Task.FromResult(new List<DownloadDecision>()));

            Mocker.GetMock<ISearchForReleases>()
                  .Setup(s => s.SeasonSearch(_series.Id, It.IsAny<int>(), false, true, true, false, null))
                  .Returns(Task.FromResult(new List<DownloadDecision>()));

            Mocker.GetMock<IProcessDownloadDecisions>()
                  .Setup(s => s.ProcessDecisions(It.IsAny<List<DownloadDecision>>()))
                  .ReturnsAsync(new ProcessedDecisions(new List<DownloadDecision>(), new List<DownloadDecision>(), new List<DownloadDecision>()));
        }

        [Test]
        public void should_search_each_monitored_scene()
        {
            _series.Seasons = new List<Season>
                              {
                                  new Season { SeasonNumber = 2020, Monitored = false },
                                  new Season { SeasonNumber = 2021, Monitored = true }
                              };

            var monitoredInUnmonitoredYear = CreateEpisode(1, 2020, true, "2020-01-01");
            var monitored = CreateEpisode(2, 2021, true, "2021-02-02");
            var unmonitored = CreateEpisode(3, 2021, false, "2021-03-03");
            var missingReleaseDate = CreateEpisode(4, 2021, true, null);

            GivenEpisodes(monitoredInUnmonitoredYear, monitored, unmonitored, missingReleaseDate);

            Subject.Execute(new SeriesSearchCommand { SeriesId = _series.Id, Trigger = CommandTrigger.Manual });

            Mocker.GetMock<ISearchForReleases>()
                  .Verify(v => v.EpisodeSearch(It.Is<Episode>(e => e.Id == monitoredInUnmonitoredYear.Id), true, false, null, null), Times.Once);

            Mocker.GetMock<ISearchForReleases>()
                  .Verify(v => v.EpisodeSearch(It.Is<Episode>(e => e.Id == monitored.Id), true, false, null, null), Times.Once);

            Mocker.GetMock<ISearchForReleases>()
                  .Verify(v => v.EpisodeSearch(It.Is<Episode>(e => e.Id == unmonitored.Id), true, false, null, null), Times.Never);

            Mocker.GetMock<ISearchForReleases>()
                  .Verify(v => v.EpisodeSearch(It.Is<Episode>(e => e.Id == missingReleaseDate.Id), true, false, null, null), Times.Never);
        }

        [Test]
        public void should_search_scenes_that_already_have_a_file()
        {
            var withFile = CreateEpisode(1, 2021, true, "2021-01-01", hasFile: true);

            GivenEpisodes(withFile);

            Subject.Execute(new SeriesSearchCommand { SeriesId = _series.Id, Trigger = CommandTrigger.Manual });

            Mocker.GetMock<ISearchForReleases>()
                  .Verify(v => v.EpisodeSearch(It.Is<Episode>(e => e.Id == withFile.Id), true, false, null, null), Times.Once);
        }

        [Test]
        public void should_only_search_missing_if_profile_does_not_allow_upgrades()
        {
            _series.Seasons = new List<Season>
            {
                new Season { SeasonNumber = 0, Monitored = false },
                new Season { SeasonNumber = 1, Monitored = true }
            };

            _series.QualityProfile.Value.UpgradeAllowed = false;

            GivenReleaseYearMode();

            Subject.Execute(new SeriesSearchCommand { SeriesId = _series.Id, Trigger = CommandTrigger.Manual });

            Mocker.GetMock<ISearchForReleases>()
                .Verify(v => v.SeasonSearch(_series.Id, It.IsAny<int>(), true, true, true, false, null), Times.Exactly(_series.Seasons.Count(s => s.Monitored)));
        }

        [Test]
        public void should_skip_scenes_that_have_a_file_if_profile_does_not_allow_upgrades()
        {
            var withFile = new Episode { Id = 1, SeriesId = _series.Id, Monitored = true, AirDate = "2024-01-01", EpisodeFileId = 10 };
            var missing = new Episode { Id = 2, SeriesId = _series.Id, Monitored = true, AirDate = "2024-01-02" };

            GivenEpisodes(withFile, missing);

            _series.QualityProfile.Value.UpgradeAllowed = false;

            Subject.Execute(new SeriesSearchCommand { SeriesId = _series.Id, Trigger = CommandTrigger.Manual });

            Mocker.GetMock<ISearchForReleases>()
                  .Verify(v => v.EpisodeSearch(It.Is<Episode>(e => e.Id == missing.Id), true, false, null, null), Times.Once);

            Mocker.GetMock<ISearchForReleases>()
                  .Verify(v => v.EpisodeSearch(It.Is<Episode>(e => e.Id == withFile.Id), true, false, null, null), Times.Never);
        }

        [Test]
        public void should_start_with_lower_seasons_first()
        {
            var searchedIds = new List<int>();
            var laterInFirstYear = CreateEpisode(1, 2021, true, "2021-06-01");
            var earlierInFirstYear = CreateEpisode(2, 2021, true, "2021-01-01");
            var secondYear = CreateEpisode(3, 2022, true, "2022-01-01");
            var thirdYear = CreateEpisode(4, 2023, true, "2023-01-01");

            GivenEpisodes(thirdYear, laterInFirstYear, secondYear, earlierInFirstYear);

            Mocker.GetMock<ISearchForReleases>()
                  .Setup(s => s.EpisodeSearch(It.IsAny<Episode>(), true, false, null, null))
                  .Returns(Task.FromResult(new List<DownloadDecision>()))
                  .Callback<Episode, bool, bool, string, string>((episode, userInvokedSearch, interactiveSearch, searchId, searchTerm) => searchedIds.Add(episode.Id));

            Subject.Execute(new SeriesSearchCommand { SeriesId = _series.Id, Trigger = CommandTrigger.Manual });

            searchedIds.Should().Equal(earlierInFirstYear.Id, laterInFirstYear.Id, secondYear.Id, thirdYear.Id);
        }

        [Test]
        public void should_report_progress_for_each_monitored_scene()
        {
            GivenEpisodes(
                CreateEpisode(1, 2021, true, "2021-01-01"),
                CreateEpisode(2, 2021, false, "2021-02-01"),
                CreateEpisode(3, 2022, true, "2022-01-01"),
                CreateEpisode(4, 2022, true, null));

            Subject.Execute(new SeriesSearchCommand { SeriesId = _series.Id, Trigger = CommandTrigger.Manual });

            Mocker.GetMock<ICommandProgressReporter>()
                  .Verify(v => v.ReportSceneProgress(_series.Title, 1, 2), Times.Once);

            Mocker.GetMock<ICommandProgressReporter>()
                  .Verify(v => v.ReportSceneProgress(_series.Title, 2, 2), Times.Once);
        }

        [Test]
        public void should_search_monitored_years_in_release_year_mode()
        {
            GivenReleaseYearMode();

            _series.Seasons = new List<Season>
                              {
                                  new Season { SeasonNumber = 2020, Monitored = false },
                                  new Season { SeasonNumber = 2021, Monitored = true },
                                  new Season { SeasonNumber = 2022, Monitored = true }
                              };

            Subject.Execute(new SeriesSearchCommand { SeriesId = _series.Id, Trigger = CommandTrigger.Manual });

            Mocker.GetMock<ISearchForReleases>()
                  .Verify(v => v.SeasonSearch(_series.Id, 2021, false, true, true, false, null), Times.Once);

            Mocker.GetMock<ISearchForReleases>()
                  .Verify(v => v.SeasonSearch(_series.Id, 2022, false, true, true, false, null), Times.Once);

            Mocker.GetMock<ISearchForReleases>()
                  .Verify(v => v.SeasonSearch(_series.Id, 2020, false, true, true, false, null), Times.Never);

            Mocker.GetMock<ISearchForReleases>()
                  .Verify(v => v.EpisodeSearch(It.IsAny<Episode>(), true, false, null, null), Times.Never);
        }

        [Test]
        public void should_search_missing_aired_scenes_when_no_year_is_monitored_in_release_year_mode()
        {
            GivenReleaseYearMode();

            var missingAired = CreateEpisode(1, 2021, true, "2020-01-01", airDateUtc: DateTime.UtcNow.AddDays(-1));
            var withFile = CreateEpisode(2, 2021, true, "2020-02-01", hasFile: true, airDateUtc: DateTime.UtcNow.AddDays(-1));
            var future = CreateEpisode(3, 2021, true, "2099-01-01", airDateUtc: DateTime.UtcNow.AddDays(1));
            var unmonitored = CreateEpisode(4, 2021, false, "2020-03-01", airDateUtc: DateTime.UtcNow.AddDays(-1));

            GivenEpisodes(missingAired, withFile, future, unmonitored);

            Subject.Execute(new SeriesSearchCommand { SeriesId = _series.Id, Trigger = CommandTrigger.Manual });

            Mocker.GetMock<ISearchForReleases>()
                  .Verify(v => v.EpisodeSearch(It.Is<Episode>(e => e.Id == missingAired.Id), true, false, null, null), Times.Once);

            Mocker.GetMock<ISearchForReleases>()
                  .Verify(v => v.EpisodeSearch(It.Is<Episode>(e => e.Id == withFile.Id), true, false, null, null), Times.Never);

            Mocker.GetMock<ISearchForReleases>()
                  .Verify(v => v.EpisodeSearch(It.Is<Episode>(e => e.Id == future.Id), true, false, null, null), Times.Never);

            Mocker.GetMock<ISearchForReleases>()
                  .Verify(v => v.EpisodeSearch(It.Is<Episode>(e => e.Id == unmonitored.Id), true, false, null, null), Times.Never);

            Mocker.GetMock<ISearchForReleases>()
                  .Verify(v => v.SeasonSearch(_series.Id, It.IsAny<int>(), false, true, true, false, null), Times.Never);
        }

        private void GivenReleaseYearMode()
        {
            Mocker.GetMock<IConfigService>()
                  .SetupGet(s => s.MonitoredSearchMode)
                  .Returns(MonitoredSearchMode.ReleaseYear);
        }

        private void GivenEpisodes(params Episode[] episodes)
        {
            Mocker.GetMock<IEpisodeService>()
                  .Setup(s => s.GetEpisodeBySeries(_series.Id))
                  .Returns(episodes.ToList());
        }

        private Episode CreateEpisode(int id, int seasonNumber, bool monitored, string airDate, bool hasFile = false, DateTime? airDateUtc = null)
        {
            return new Episode
                   {
                       Id = id,
                       SeriesId = _series.Id,
                       SeasonNumber = seasonNumber,
                       Monitored = monitored,
                       AirDate = airDate,
                       AirDateUtc = airDateUtc,
                       EpisodeFileId = hasFile ? id : 0,
                       Title = "Scene " + id
                   };
        }
    }
}
