using System;
using System.Collections.Generic;
using System.Linq;
using NLog;
using NzbDrone.Common.Extensions;
using NzbDrone.Core.Configuration;
using NzbDrone.Core.MediaCover;
using NzbDrone.Core.Messaging.Commands;
using NzbDrone.Core.Messaging.Events;
using NzbDrone.Core.Tv.Events;

namespace NzbDrone.Core.Tv
{
    public interface IRefreshEpisodeService
    {
        void RefreshEpisodeInfo(Series series, IEnumerable<Episode> remoteEpisodes, SceneProgressTracker progress = null);
    }

    public class RefreshEpisodeService : IRefreshEpisodeService
    {
        private readonly IEpisodeService _episodeService;
        private readonly IConfigService _configService;
        private readonly IEventAggregator _eventAggregator;
        private readonly Logger _logger;

        public RefreshEpisodeService(IEpisodeService episodeService, IConfigService configService, IEventAggregator eventAggregator, Logger logger)
        {
            _episodeService = episodeService;
            _configService = configService;
            _eventAggregator = eventAggregator;
            _logger = logger;
        }

        public void RefreshEpisodeInfo(Series series, IEnumerable<Episode> remoteEpisodes, SceneProgressTracker progress = null)
        {
            _logger.Info("Starting episode info refresh for: {0}", series);
            var successCount = 0;
            var failCount = 0;

            var existingEpisodes = _episodeService.GetEpisodeBySeries(series.Id);
            var seasons = series.Seasons;
            var hasExisting = existingEpisodes.Any();
            var duplicateEpisodes = RemoveDuplicateEpisodes(existingEpisodes);

            var updateList = new List<Episode>();
            var newList = new List<Episode>();
            var dupeFreeRemoteEpisodes = remoteEpisodes.DistinctBy(m => new { m.SeasonNumber, m.AirDate, m.Title }).ToList();

            foreach (var episode in OrderEpisodes(series, dupeFreeRemoteEpisodes))
            {
                CommandCancellation.ThrowIfCancelled();

                try
                {
                    var episodeToUpdate = GetEpisodeToUpdate(series, episode, existingEpisodes);

                    if (episodeToUpdate != null)
                    {
                        existingEpisodes.Remove(episodeToUpdate);
                        updateList.Add(episodeToUpdate);
                    }
                    else
                    {
                        episodeToUpdate = new Episode();
                        episodeToUpdate.Monitored = GetMonitoredStatus(episode, seasons, series);
                        newList.Add(episodeToUpdate);
                    }

                    episodeToUpdate.SeriesId = series.Id;
                    episodeToUpdate.TvdbId = episode.TvdbId;
                    episodeToUpdate.ExternalId = episode.ExternalId;
                    episodeToUpdate.SeasonNumber = episode.SeasonNumber;
                    episodeToUpdate.Runtime = episode.Runtime;
                    episodeToUpdate.AbsoluteEpisodeNumber = episode.AbsoluteEpisodeNumber;
                    episodeToUpdate.Title = episode.Title ?? "TBA";
                    episodeToUpdate.Overview = episode.Overview;
                    episodeToUpdate.Actors = episode.Actors;
                    episodeToUpdate.AirDate = episode.AirDate;
                    episodeToUpdate.AirDateUtc = episode.AirDateUtc;
                    episodeToUpdate.Ratings = episode.Ratings;

                    if (ShouldPreserveExistingImages(episodeToUpdate, episode))
                    {
                        // Keep existing DB screenshots when refetch is disabled
                    }
                    else
                    {
                        episodeToUpdate.Images = episode.Images;
                    }

                    successCount++;
                }
                catch (Exception e)
                {
                    _logger.Fatal(e, "An error has occurred while updating episode info for series {0}. {1}", series, episode);
                    failCount++;
                }
                finally
                {
                    progress?.ReportSceneProcessed();
                }
            }

            UnmonitorReaddedEpisodes(series, newList, hasExisting);

            var allEpisodes = new List<Episode>();
            allEpisodes.AddRange(newList);
            allEpisodes.AddRange(updateList);

            _episodeService.DeleteMany(existingEpisodes.Concat(duplicateEpisodes).ToList());
            _episodeService.UpdateMany(updateList);
            _episodeService.InsertMany(newList);

            _eventAggregator.PublishEvent(new EpisodeInfoRefreshedEvent(series, newList, updateList, existingEpisodes));

            if (failCount != 0)
            {
                _logger.Info("Finished episode refresh for series: {0}. Successful: {1} - Failed: {2} ",
                    series.Title,
                    successCount,
                    failCount);
            }
            else
            {
                _logger.Info("Finished episode refresh for series: {0}.", series);
            }
        }

        private bool GetMonitoredStatus(Episode episode, IEnumerable<Season> seasons, Series series)
        {
            if (series.MonitorNewItems == NewItemMonitorTypes.None)
            {
                return false;
            }

            // If the series was set to monitor "Existing" only, don't monitor new episodes without files
            if (series.AddOptions?.Monitor == MonitorTypes.Existing && episode?.HasFile != true)
            {
                return false;
            }

            var season = seasons.SingleOrDefault(c => c.SeasonNumber == episode.SeasonNumber);
            return season == null || season.Monitored;
        }

        private void UnmonitorReaddedEpisodes(Series series, List<Episode> episodes, bool hasExisting)
        {
            if (series.AddOptions != null)
            {
                return;
            }

            var threshold = DateTime.UtcNow.AddDays(-14);

            var oldEpisodes = episodes.Where(e => e.AirDateUtc.HasValue && e.AirDateUtc.Value.Before(threshold)).ToList();

            if (oldEpisodes.Any())
            {
                if (hasExisting)
                {
                    _logger.Warn("Show {0} ({1}) had {2} old episodes appear, please check monitored status.", series.TvdbId, series.Title, oldEpisodes.Count);
                }
                else
                {
                    threshold = DateTime.UtcNow.AddDays(-1);

                    foreach (var episode in episodes)
                    {
                        if (episode.AirDateUtc.HasValue && episode.AirDateUtc.Value.Before(threshold))
                        {
                            episode.Monitored = false;
                        }
                    }

                    _logger.Warn("Show {0} ({1}) had {2} old episodes appear, unmonitored aired episodes to prevent unexpected downloads.", series.TvdbId, series.Title, oldEpisodes.Count);
                }
            }
        }

        private Episode GetEpisodeToUpdate(Series series, Episode episode, List<Episode> existingEpisodes)
        {
            if (episode.TvdbId > 0)
            {
                var matchedByTvdbId = existingEpisodes.FirstOrDefault(e => e.TvdbId == episode.TvdbId);

                if (matchedByTvdbId != null)
                {
                    return matchedByTvdbId;
                }
            }

            if (episode.ExternalId.IsNotNullOrWhiteSpace())
            {
                var matchedByExternalId = existingEpisodes.FirstOrDefault(e => e.ExternalId == episode.ExternalId);

                if (matchedByExternalId != null)
                {
                    return matchedByExternalId;
                }
            }

            return existingEpisodes.FirstOrDefault(e => e.SeasonNumber == episode.SeasonNumber && e.AirDate == episode.AirDate);
        }

        private static List<Episode> RemoveDuplicateEpisodes(List<Episode> existingEpisodes)
        {
            var duplicates = new List<Episode>();
            var groups = existingEpisodes
                .GroupBy(GetDuplicateKey)
                .Where(group => group.Count() > 1)
                .ToList();

            foreach (var group in groups)
            {
                var keeper = group
                    .OrderByDescending(episode => episode.EpisodeFileId > 0)
                    .ThenBy(episode => episode.Id)
                    .First();

                foreach (var extra in group)
                {
                    if (ReferenceEquals(extra, keeper))
                    {
                        continue;
                    }

                    duplicates.Add(extra);
                    existingEpisodes.Remove(extra);
                }
            }

            return duplicates;
        }

        private static string GetDuplicateKey(Episode episode)
        {
            if (episode.TvdbId > 0)
            {
                return $"tvdb:{episode.TvdbId}";
            }

            if (episode.ExternalId.IsNotNullOrWhiteSpace())
            {
                return $"external:{episode.ExternalId}";
            }

            return $"title:{episode.SeasonNumber}|{episode.AirDate}|{episode.Title}";
        }

        private bool ShouldPreserveExistingImages(Episode existingEpisode, Episode remoteEpisode)
        {
            if (_configService.TpdbRefetchThumbnails)
            {
                return false;
            }

            return HasScreenshot(existingEpisode) && !HasScreenshot(remoteEpisode);
        }

        private static bool HasScreenshot(Episode episode)
        {
            return episode.Images?.Any(i => i.CoverType == MediaCoverTypes.Screenshot && i.RemoteUrl.IsNotNullOrWhiteSpace()) == true;
        }

        private IEnumerable<Episode> OrderEpisodes(Series series, List<Episode> episodes)
        {
            return episodes.OrderBy(e => e.SeasonNumber).ThenBy(e => e.AirDate);
        }
    }
}
