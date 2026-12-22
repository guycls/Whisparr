using System;
using System.Linq;
using NLog;
using NzbDrone.Common.Extensions;
using NzbDrone.Common.Instrumentation.Extensions;
using NzbDrone.Core.Configuration;
using NzbDrone.Core.Download;
using NzbDrone.Core.Messaging.Commands;
using NzbDrone.Core.Tv;

namespace NzbDrone.Core.IndexerSearch
{
    public class SeriesSearchService : IExecute<SeriesSearchCommand>
    {
        private readonly ISeriesService _seriesService;
        private readonly IEpisodeService _episodeService;
        private readonly ISearchForReleases _releaseSearchService;
        private readonly IProcessDownloadDecisions _processDownloadDecisions;
        private readonly ICommandProgressReporter _commandProgressReporter;
        private readonly IConfigService _configService;
        private readonly Logger _logger;

        public SeriesSearchService(ISeriesService seriesService,
                                   IEpisodeService episodeService,
                                   ISearchForReleases releaseSearchService,
                                   IProcessDownloadDecisions processDownloadDecisions,
                                   ICommandProgressReporter commandProgressReporter,
                                   IConfigService configService,
                                   Logger logger)
        {
            _seriesService = seriesService;
            _episodeService = episodeService;
            _releaseSearchService = releaseSearchService;
            _processDownloadDecisions = processDownloadDecisions;
            _commandProgressReporter = commandProgressReporter;
            _configService = configService;
            _logger = logger;
        }

        public void Execute(SeriesSearchCommand message)
        {
            var series = _seriesService.GetSeries(message.SeriesId);
            var userInvokedSearch = message.Trigger == CommandTrigger.Manual;

            if (_configService.MonitoredSearchMode == MonitoredSearchMode.ReleaseYear)
            {
                SearchByReleaseYear(series, userInvokedSearch);
                return;
            }

            SearchIndividualScenes(series, userInvokedSearch);
        }

        private void SearchIndividualScenes(Series series, bool userInvokedSearch)
        {
            var downloadedCount = 0;
            var upgradeAllowed = series.QualityProfile.Value.UpgradeAllowed;
            var episodes = _episodeService.GetEpisodeBySeries(series.Id);

            foreach (var episode in episodes.Where(e => e.Monitored && e.AirDate.IsNullOrWhiteSpace()))
            {
                _logger.Debug("Skipping monitored scene {0} because it has no release date", episode);
            }

            var scenesToSearch = episodes
                .Where(e => e.Monitored && e.AirDate.IsNotNullOrWhiteSpace())
                .Where(e => upgradeAllowed || !e.HasFile)
                .OrderBy(e => e.SeasonNumber)
                .ThenBy(e => e.AirDate)
                .ToList();

            var progress = new SceneProgressTracker(_commandProgressReporter, series.Title, scenesToSearch.Count);

            foreach (var episode in scenesToSearch)
            {
                CommandCancellation.ThrowIfCancelled();

                var decisions = _releaseSearchService.EpisodeSearch(episode, userInvokedSearch, false).GetAwaiter().GetResult();
                var processDecisions = _processDownloadDecisions.ProcessDecisions(decisions).GetAwaiter().GetResult();
                downloadedCount += processDecisions.Grabbed.Count;

                progress.ReportSceneProcessed();
            }

            _logger.ProgressInfo("Series search completed. {0} reports downloaded.", downloadedCount);
        }

        private void SearchByReleaseYear(Series series, bool userInvokedSearch)
        {
            var downloadedCount = 0;
            var profile = series.QualityProfile.Value;

            if (series.Seasons.None(s => s.Monitored))
            {
                _logger.Debug("No seasons of {0} are monitored, searching for all monitored episodes", series.Title);

                var episodes = _episodeService.GetEpisodeBySeries(series.Id)
                    .Where(e => e.Monitored &&
                                !e.HasFile &&
                                e.AirDateUtc.HasValue &&
                                e.AirDateUtc.Value.Before(DateTime.UtcNow))
                    .ToList();

                var progress = new SceneProgressTracker(_commandProgressReporter, series.Title, episodes.Count);

                foreach (var episode in episodes)
                {
                    CommandCancellation.ThrowIfCancelled();

                    var decisions = _releaseSearchService.EpisodeSearch(episode, userInvokedSearch, false).GetAwaiter().GetResult();
                    var processDecisions = _processDownloadDecisions.ProcessDecisions(decisions).GetAwaiter().GetResult();
                    downloadedCount += processDecisions.Grabbed.Count;

                    progress.ReportSceneProcessed();
                }
            }
            else
            {
                var monitoredSeasons = series.Seasons.Where(s => s.Monitored).OrderBy(s => s.SeasonNumber).ToList();
                var progress = new SceneProgressTracker(_commandProgressReporter, series.Title, monitoredSeasons.Count);

                foreach (var season in monitoredSeasons)
                {
                    CommandCancellation.ThrowIfCancelled();

                    var decisions = _releaseSearchService.SeasonSearch(series.Id, season.SeasonNumber, !profile.UpgradeAllowed, true, userInvokedSearch, false).GetAwaiter().GetResult();
                    var processDecisions = _processDownloadDecisions.ProcessDecisions(decisions).GetAwaiter().GetResult();
                    downloadedCount += processDecisions.Grabbed.Count;

                    progress.ReportSceneProcessed();
                }
            }

            _logger.ProgressInfo("Series search completed. {0} reports downloaded.", downloadedCount);
        }
    }
}
