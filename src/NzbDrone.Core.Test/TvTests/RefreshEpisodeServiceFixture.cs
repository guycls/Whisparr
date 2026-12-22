using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using FizzWare.NBuilder;
using FluentAssertions;
using Moq;
using NUnit.Framework;
using NzbDrone.Common.Extensions;
using NzbDrone.Core.Configuration;
using NzbDrone.Core.MediaCover;
using NzbDrone.Core.Messaging.Commands;
using NzbDrone.Core.MetadataSource.SkyHook;
using NzbDrone.Core.ProgressMessaging;
using NzbDrone.Core.Test.Framework;
using NzbDrone.Core.Tv;
using NzbDrone.Test.Common;

namespace NzbDrone.Core.Test.TvTests
{
    [TestFixture]
    public class RefreshEpisodeServiceFixture : CoreTest<RefreshEpisodeService>
    {
        private List<Episode> _insertedEpisodes;
        private List<Episode> _updatedEpisodes;
        private List<Episode> _deletedEpisodes;
        private Tuple<Series, List<Episode>> _myFamilyPies;

        [OneTimeSetUp]
        public void TestFixture()
        {
            UseRealHttp();

            _myFamilyPies = Mocker.Resolve<SkyHookProxy>().GetSeriesInfo(77); // My Family Pies

            // Remove specials.
            _myFamilyPies.Item2.RemoveAll(v => v.SeasonNumber == 0);
        }

        private List<Episode> GetEpisodes()
        {
            return _myFamilyPies.Item2.JsonClone();
        }

        private Series GetSeries()
        {
            var series = _myFamilyPies.Item1.JsonClone();
            series.Seasons = new List<Season>();

            return series;
        }

        [SetUp]
        public void Setup()
        {
            _insertedEpisodes = new List<Episode>();
            _updatedEpisodes = new List<Episode>();
            _deletedEpisodes = new List<Episode>();

            Mocker.GetMock<IEpisodeService>().Setup(c => c.InsertMany(It.IsAny<List<Episode>>()))
                .Callback<List<Episode>>(e => _insertedEpisodes = e);

            Mocker.GetMock<IEpisodeService>().Setup(c => c.UpdateMany(It.IsAny<List<Episode>>()))
                .Callback<List<Episode>>(e => _updatedEpisodes = e);

            Mocker.GetMock<IEpisodeService>().Setup(c => c.DeleteMany(It.IsAny<List<Episode>>()))
                .Callback<List<Episode>>(e => _deletedEpisodes = e);

            Mocker.GetMock<IConfigService>()
                .SetupGet(c => c.TpdbRefetchThumbnails)
                .Returns(false);
        }

        [Test]
        public void should_create_all_when_no_existing_episodes()
        {
            Mocker.GetMock<IEpisodeService>().Setup(c => c.GetEpisodeBySeries(It.IsAny<int>()))
                .Returns(new List<Episode>());

            Subject.RefreshEpisodeInfo(GetSeries(), GetEpisodes());

            _insertedEpisodes.Should().HaveSameCount(GetEpisodes());
            _updatedEpisodes.Should().BeEmpty();
            _deletedEpisodes.Should().BeEmpty();

            ExceptionVerification.ExpectedWarns(1);
        }

        [Test]
        public void should_update_all_when_all_existing_episodes()
        {
            Mocker.GetMock<IEpisodeService>().Setup(c => c.GetEpisodeBySeries(It.IsAny<int>()))
                .Returns(GetEpisodes());

            Subject.RefreshEpisodeInfo(GetSeries(), GetEpisodes());

            _insertedEpisodes.Should().BeEmpty();
            _updatedEpisodes.Should().HaveSameCount(GetEpisodes());
            _deletedEpisodes.Should().BeEmpty();
        }

        [Test]
        public void should_delete_all_when_all_existing_episodes_are_gone_from_datasource()
        {
            Mocker.GetMock<IEpisodeService>().Setup(c => c.GetEpisodeBySeries(It.IsAny<int>()))
                .Returns(GetEpisodes());

            Subject.RefreshEpisodeInfo(GetSeries(), new List<Episode>());

            _insertedEpisodes.Should().BeEmpty();
            _updatedEpisodes.Should().BeEmpty();
            _deletedEpisodes.Should().HaveSameCount(GetEpisodes());
        }

        [Test]
        public void should_delete_duplicated_episodes_based_on_season_episode_number()
        {
            var duplicateEpisodes = GetEpisodes().Skip(5).Take(2).ToList();

            Mocker.GetMock<IEpisodeService>().Setup(c => c.GetEpisodeBySeries(It.IsAny<int>()))
                .Returns(GetEpisodes().Union(duplicateEpisodes).ToList());

            Subject.RefreshEpisodeInfo(GetSeries(), GetEpisodes());

            _insertedEpisodes.Should().BeEmpty();
            _updatedEpisodes.Should().HaveSameCount(GetEpisodes());
            _deletedEpisodes.Should().HaveSameCount(duplicateEpisodes);
        }

        [Test]
        public void should_not_change_monitored_status_for_existing_episodes()
        {
            var series = GetSeries();
            series.Seasons = new List<Season>();
            series.Seasons.Add(new Season { SeasonNumber = 1, Monitored = false });

            var episodes = GetEpisodes();

            episodes.ForEach(e => e.Monitored = true);

            Mocker.GetMock<IEpisodeService>().Setup(c => c.GetEpisodeBySeries(It.IsAny<int>()))
                .Returns(episodes);

            Subject.RefreshEpisodeInfo(series, GetEpisodes());

            _updatedEpisodes.Should().HaveSameCount(GetEpisodes());
            _updatedEpisodes.Should().OnlyContain(e => e.Monitored == true);
        }

        [Test]
        public void should_not_set_monitored_status_for_old_episodes_to_false_if_episodes_existed()
        {
            var series = GetSeries();
            series.Seasons = new List<Season>();
            series.Seasons.Add(new Season { SeasonNumber = 1, Monitored = true });

            var episodes = GetEpisodes().OrderBy(v => v.SeasonNumber).ThenBy(v => v.AirDateUtc).Take(5).ToList();

            episodes[1].AirDateUtc = DateTime.UtcNow.AddDays(-15);
            episodes[2].AirDateUtc = DateTime.UtcNow.AddDays(-10);
            episodes[3].AirDateUtc = DateTime.UtcNow.AddDays(1);

            var existingEpisodes = episodes.Skip(4).ToList();

            Mocker.GetMock<IEpisodeService>().Setup(c => c.GetEpisodeBySeries(It.IsAny<int>()))
                .Returns(existingEpisodes);

            Subject.RefreshEpisodeInfo(series, episodes);

            _insertedEpisodes = _insertedEpisodes.OrderBy(v => v.AirDateUtc).ToList();

            _insertedEpisodes.Should().HaveCount(4);
            _insertedEpisodes[0].Monitored.Should().Be(true);
            _insertedEpisodes[1].Monitored.Should().Be(true);
            _insertedEpisodes[2].Monitored.Should().Be(true);
            _insertedEpisodes[3].Monitored.Should().Be(true);

            ExceptionVerification.ExpectedWarns(1);
        }

        [Test]
        public void should_set_monitored_status_for_old_episodes_to_false_if_no_episodes_existed()
        {
            var series = GetSeries();
            series.Seasons = new List<Season>();

            var episodes = GetEpisodes().OrderBy(v => v.AirDateUtc).Take(4).ToList();

            episodes[1].AirDateUtc = DateTime.UtcNow.AddDays(-15);
            episodes[2].AirDateUtc = DateTime.UtcNow.AddDays(-10);
            episodes[3].AirDateUtc = DateTime.UtcNow.AddDays(1);

            Mocker.GetMock<IEpisodeService>().Setup(c => c.GetEpisodeBySeries(It.IsAny<int>()))
                .Returns(new List<Episode>());

            Subject.RefreshEpisodeInfo(series, episodes);

            _insertedEpisodes = _insertedEpisodes.OrderBy(v => v.AirDateUtc).ToList();

            _insertedEpisodes.Should().HaveSameCount(episodes);
            _insertedEpisodes[0].Monitored.Should().Be(false);
            _insertedEpisodes[1].Monitored.Should().Be(false);
            _insertedEpisodes[2].Monitored.Should().Be(false);
            _insertedEpisodes[3].Monitored.Should().Be(true);

            ExceptionVerification.ExpectedWarns(1);
        }

        [Test]
        public void should_remove_duplicate_remote_episodes_before_processing()
        {
            Mocker.GetMock<IEpisodeService>().Setup(c => c.GetEpisodeBySeries(It.IsAny<int>()))
                .Returns(new List<Episode>());

            var episodes = Builder<Episode>.CreateListOfSize(5)
                                           .TheFirst(2)
                                           .With(e => e.SeasonNumber = 1)
                                           .With(e => e.AirDate = "2016-01-02")
                                           .With(e => e.Title = "Some Title")
                                           .Build()
                                           .ToList();

            Subject.RefreshEpisodeInfo(GetSeries(), episodes);

            _insertedEpisodes.Should().HaveCount(episodes.Count - 1);
            _updatedEpisodes.Should().BeEmpty();
            _deletedEpisodes.Should().BeEmpty();
        }

        [Test]
        public void should_delete_duplicate_existing_episodes_with_the_same_tvdb_id()
        {
            var remote = Builder<Episode>.CreateNew()
                .With(e => e.TvdbId = 42)
                .With(e => e.SeasonNumber = 2022)
                .With(e => e.Title = "Same Title")
                .With(e => e.AirDate = "2022-09-10")
                .With(e => e.EpisodeFileId = 0)
                .Build();

            var existing = Builder<Episode>.CreateListOfSize(2)
                .All()
                .With(e => e.TvdbId = 42)
                .With(e => e.SeasonNumber = 2022)
                .With(e => e.Title = "Same Title")
                .With(e => e.AirDate = "2022-09-10")
                .With(e => e.EpisodeFileId = 0)
                .TheFirst(1)
                .With(e => e.Id = 10)
                .TheNext(1)
                .With(e => e.Id = 20)
                .Build()
                .ToList();

            Mocker.GetMock<IEpisodeService>().Setup(c => c.GetEpisodeBySeries(It.IsAny<int>()))
                .Returns(existing);

            Subject.RefreshEpisodeInfo(GetSeries(), new List<Episode> { remote });

            _updatedEpisodes.Should().ContainSingle(e => e.Id == 10);
            _insertedEpisodes.Should().BeEmpty();
            _deletedEpisodes.Should().ContainSingle(e => e.Id == 20);
        }

        [Test]
        [Ignore("tpdb will always have an air date, if no air date then date of import is used as an air date, blame Gykes if not the case")]
        public void should_override_empty_airdate_for_direct_to_dvd()
        {
            var series = GetSeries();
            series.Status = SeriesStatusType.Ended;

            var episodes = Builder<Episode>.CreateListOfSize(10)
                                           .All()
                                           .With(v => v.AirDateUtc = null)
                                           .BuildListOfNew();

            Mocker.GetMock<IEpisodeService>().Setup(c => c.GetEpisodeBySeries(It.IsAny<int>()))
                .Returns(new List<Episode>());

            List<Episode> updateEpisodes = null;
            Mocker.GetMock<IEpisodeService>().Setup(c => c.InsertMany(It.IsAny<List<Episode>>()))
                .Callback<List<Episode>>(c => updateEpisodes = c);

            Subject.RefreshEpisodeInfo(series, episodes);

            updateEpisodes.Should().NotBeNull();
            updateEpisodes.Should().NotBeEmpty();
            updateEpisodes.All(v => v.AirDateUtc.HasValue).Should().BeTrue();
        }

        [Test]
        public void should_use_tba_for_episode_title_when_null()
        {
            Mocker.GetMock<IEpisodeService>().Setup(c => c.GetEpisodeBySeries(It.IsAny<int>()))
                .Returns(new List<Episode>());

            var episodes = Builder<Episode>.CreateListOfSize(1)
                                           .All()
                                           .With(e => e.Title = null)
                                           .Build()
                                           .ToList();

            Subject.RefreshEpisodeInfo(GetSeries(), episodes);

            _insertedEpisodes.First().Title.Should().Be("TBA");
        }

        [Test]
        public void should_not_update_air_date_when_more_than_three_episodes_air_on_the_same_day()
        {
            Mocker.GetMock<IEpisodeService>().Setup(c => c.GetEpisodeBySeries(It.IsAny<int>()))
                .Returns(new List<Episode>());

            var now = DateTime.UtcNow;
            var series = GetSeries();

            var episodes = Builder<Episode>.CreateListOfSize(4)
                                           .All()
                                           .With(e => e.SeasonNumber = 1)
                                           .With(e => e.AirDate = now.ToShortDateString())
                                           .With(e => e.AirDateUtc = now)
                                           .Build()
                                           .ToList();

            Subject.RefreshEpisodeInfo(series, episodes);

            _insertedEpisodes.Should().OnlyContain(e => e.AirDateUtc.Value.ToString("s") == episodes.First().AirDateUtc.Value.ToString("s"));
        }

        [Test]
        public void should_preserve_existing_screenshot_when_refetch_disabled()
        {
            var existingEpisodes = GetEpisodes().Take(1).ToList();
            existingEpisodes[0].Images = new List<MediaCover.MediaCover>
            {
                new MediaCover.MediaCover(MediaCoverTypes.Screenshot, "https://example.com/existing.jpg")
            };

            var remoteEpisodes = GetEpisodes().Take(1).ToList();
            remoteEpisodes[0].Images = new List<MediaCover.MediaCover>();

            Mocker.GetMock<IEpisodeService>().Setup(c => c.GetEpisodeBySeries(It.IsAny<int>()))
                .Returns(existingEpisodes);

            Subject.RefreshEpisodeInfo(GetSeries(), remoteEpisodes);

            _updatedEpisodes.Should().ContainSingle();
            _updatedEpisodes[0].Images.Should().ContainSingle(i =>
                i.CoverType == MediaCoverTypes.Screenshot &&
                i.RemoteUrl == "https://example.com/existing.jpg");
        }

        [Test]
        public void should_stop_between_scenes_when_cancelled()
        {
            Mocker.GetMock<IEpisodeService>().Setup(c => c.GetEpisodeBySeries(It.IsAny<int>()))
                .Returns(new List<Episode>());

            var cancellation = new CancellationTokenSource();
            var reporter = new Mock<ICommandProgressReporter>();
            reporter.Setup(r => r.ReportSceneProgress(It.IsAny<string>(), It.IsAny<int>(), It.IsAny<int>()))
                .Callback(() => cancellation.Cancel());
            var progress = new SceneProgressTracker(reporter.Object, "Studio", 2);
            var episodes = new List<Episode>
            {
                new Episode { Title = "One", SeasonNumber = 1, TvdbId = 1, AirDate = "2020-01-01" },
                new Episode { Title = "Two", SeasonNumber = 1, TvdbId = 2, AirDate = "2020-01-02" }
            };

            ProgressMessageContext.CancellationToken = cancellation.Token;

            try
            {
                Action act = () => Subject.RefreshEpisodeInfo(GetSeries(), episodes, progress);
                act.Should().Throw<OperationCanceledException>();
            }
            finally
            {
                ProgressMessageContext.CancellationToken = CancellationToken.None;
            }

            Mocker.GetMock<IEpisodeService>().Verify(s => s.InsertMany(It.IsAny<List<Episode>>()), Times.Never);
            Mocker.GetMock<IEpisodeService>().Verify(s => s.UpdateMany(It.IsAny<List<Episode>>()), Times.Never);
        }

        private static Episode GivenScene(int tvdbId, string title, int episodeFileId = 0)
        {
            return new Episode
            {
                Id = tvdbId * 10,
                TvdbId = tvdbId,
                SeasonNumber = 2020,
                AirDate = "2020-05-01",
                Title = title,
                EpisodeFileId = episodeFileId
            };
        }

        [Test]
        public void should_not_give_new_episode_the_file_of_another_episode_on_the_same_day()
        {
            Mocker.GetMock<IEpisodeService>().Setup(c => c.GetEpisodeBySeries(It.IsAny<int>()))
                .Returns(new List<Episode> { GivenScene(1, "First", 100), GivenScene(2, "Second", 200) });

            Subject.RefreshEpisodeInfo(GetSeries(), new List<Episode>
            {
                GivenScene(3, "New"),
                GivenScene(1, "First"),
                GivenScene(2, "Second")
            });

            _updatedEpisodes.Should().HaveCount(2);
            _updatedEpisodes.Single(e => e.TvdbId == 1).EpisodeFileId.Should().Be(100);
            _updatedEpisodes.Single(e => e.TvdbId == 2).EpisodeFileId.Should().Be(200);
            _insertedEpisodes.Should().ContainSingle(e => e.TvdbId == 3 && e.EpisodeFileId == 0);
            _deletedEpisodes.Should().BeEmpty();
        }

        [Test]
        public void should_keep_episode_if_its_id_was_replaced()
        {
            Mocker.GetMock<IEpisodeService>().Setup(c => c.GetEpisodeBySeries(It.IsAny<int>()))
                .Returns(new List<Episode> { GivenScene(1, "First", 100), GivenScene(2, "Second", 200) });

            Subject.RefreshEpisodeInfo(GetSeries(), new List<Episode>
            {
                GivenScene(1, "First"),
                GivenScene(4, "Second")
            });

            _updatedEpisodes.Should().HaveCount(2);
            _updatedEpisodes.Single(e => e.TvdbId == 4).EpisodeFileId.Should().Be(200);
            _insertedEpisodes.Should().BeEmpty();
            _deletedEpisodes.Should().BeEmpty();
        }

        private static Episode GivenSameDateEpisode(int id, int tvdbId, string title, int episodeFileId = 0)
        {
            return new Episode
            {
                Id = id,
                TvdbId = tvdbId,
                SeasonNumber = 2026,
                AirDate = "2026-08-31",
                Title = title,
                EpisodeFileId = episodeFileId
            };
        }

        [Test]
        public void should_match_existing_episodes_by_id_when_same_date_episodes_are_returned_in_a_different_order()
        {
            Mocker.GetMock<IEpisodeService>().Setup(c => c.GetEpisodeBySeries(It.IsAny<int>()))
                .Returns(new List<Episode>
                {
                    GivenSameDateEpisode(100, 1, "Summer Snatch", 10),
                    GivenSameDateEpisode(200, 2, "Rub Me Down! The Best Of Pervy Massages", 20)
                });

            Subject.RefreshEpisodeInfo(GetSeries(), new List<Episode>
            {
                GivenSameDateEpisode(0, 2, "Rub Me Down! The Best Of Pervy Massages"),
                GivenSameDateEpisode(0, 1, "Summer Snatch")
            });

            _insertedEpisodes.Should().BeEmpty();
            _deletedEpisodes.Should().BeEmpty();
            _updatedEpisodes.Should().HaveCount(2);
            _updatedEpisodes.Single(e => e.Id == 100).TvdbId.Should().Be(1);
            _updatedEpisodes.Single(e => e.Id == 100).Title.Should().Be("Summer Snatch");
            _updatedEpisodes.Single(e => e.Id == 200).TvdbId.Should().Be(2);
            _updatedEpisodes.Single(e => e.Id == 200).Title.Should().Be("Rub Me Down! The Best Of Pervy Massages");
        }

        [Test]
        public void should_match_existing_same_date_episodes_by_title_when_ids_do_not_match()
        {
            Mocker.GetMock<IEpisodeService>().Setup(c => c.GetEpisodeBySeries(It.IsAny<int>()))
                .Returns(new List<Episode>
                {
                    GivenSameDateEpisode(100, 0, "Summer Snatch", 10),
                    GivenSameDateEpisode(200, 0, "Rub Me Down! The Best Of Pervy Massages", 20)
                });

            Subject.RefreshEpisodeInfo(GetSeries(), new List<Episode>
            {
                GivenSameDateEpisode(0, 2, "Rub Me Down - The Best of Pervy Massages"),
                GivenSameDateEpisode(0, 1, "Summer Snatch")
            });

            _insertedEpisodes.Should().BeEmpty();
            _deletedEpisodes.Should().BeEmpty();
            _updatedEpisodes.Single(e => e.Id == 100).TvdbId.Should().Be(1);
            _updatedEpisodes.Single(e => e.Id == 200).TvdbId.Should().Be(2);
        }

        [Test]
        public void should_match_existing_episode_by_date_when_it_is_the_only_episode_on_that_date_and_title_changed()
        {
            Mocker.GetMock<IEpisodeService>().Setup(c => c.GetEpisodeBySeries(It.IsAny<int>()))
                .Returns(new List<Episode>
                {
                    GivenSameDateEpisode(100, 0, "Sumer Snatch", 10)
                });

            Subject.RefreshEpisodeInfo(GetSeries(), new List<Episode>
            {
                GivenSameDateEpisode(0, 1, "Summer Snatch")
            });

            _insertedEpisodes.Should().BeEmpty();
            _deletedEpisodes.Should().BeEmpty();
            _updatedEpisodes.Single().Id.Should().Be(100);
            _updatedEpisodes.Single().Title.Should().Be("Summer Snatch");
        }

        [Test]
        public void should_not_match_existing_episode_by_date_when_its_title_matches_another_remote_episode()
        {
            Mocker.GetMock<IEpisodeService>().Setup(c => c.GetEpisodeBySeries(It.IsAny<int>()))
                .Returns(new List<Episode>
                {
                    GivenSameDateEpisode(100, 0, "Summer Snatch", 10)
                });

            Subject.RefreshEpisodeInfo(GetSeries(), new List<Episode>
            {
                GivenSameDateEpisode(0, 3, "A Brand New Scene"),
                GivenSameDateEpisode(0, 1, "Summer Snatch")
            });

            _deletedEpisodes.Should().BeEmpty();
            _updatedEpisodes.Single().Id.Should().Be(100);
            _updatedEpisodes.Single().TvdbId.Should().Be(1);
            _insertedEpisodes.Single().TvdbId.Should().Be(3);
        }

        [Test]
        public void should_not_match_existing_episode_that_belongs_to_another_remote_episode()
        {
            Mocker.GetMock<IEpisodeService>().Setup(c => c.GetEpisodeBySeries(It.IsAny<int>()))
                .Returns(new List<Episode>
                {
                    GivenSameDateEpisode(100, 1, "Summer Snatch", 10)
                });

            Subject.RefreshEpisodeInfo(GetSeries(), new List<Episode>
            {
                GivenSameDateEpisode(0, 3, "A Brand New Scene"),
                GivenSameDateEpisode(0, 1, "Summer Snatch")
            });

            _deletedEpisodes.Should().BeEmpty();
            _updatedEpisodes.Single().Id.Should().Be(100);
            _updatedEpisodes.Single().TvdbId.Should().Be(1);
            _insertedEpisodes.Single().TvdbId.Should().Be(3);
        }
    }
}
