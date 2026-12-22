using System.Collections.Generic;
using System.Linq;
using NzbDrone.Common.Cache;
using NzbDrone.Core.MediaFiles.Events;
using NzbDrone.Core.Messaging.Events;
using NzbDrone.Core.Profiles.Qualities;
using NzbDrone.Core.Qualities;
using NzbDrone.Core.Tv;
using NzbDrone.Core.Tv.Events;

namespace NzbDrone.Core.SeriesStats
{
    public interface ISeriesStatisticsService
    {
        List<SeriesStatistics> SeriesStatistics();
        SeriesStatistics SeriesStatistics(int seriesId, int qualityProfileId);
    }

    public class SeriesStatisticsService : ISeriesStatisticsService,
                                           IHandle<EpisodeImportedEvent>,
                                           IHandle<EpisodeFileDeletedEvent>,
                                           IHandle<EpisodeFileAddedEvent>,
                                           IHandle<SeriesDeletedEvent>
    {
        private const string AllStatsKey = "all";

        private readonly ISeriesStatisticsRepository _seriesStatisticsRepository;
        private readonly ISeriesService _seriesService;
        private readonly IQualityProfileService _qualityProfileService;

        // Only the query results are cached. Sorting by quality profile happens on every read,
        // so a profile change does not need to invalidate anything.
        private readonly ICached<List<SeasonStatistics>> _allStatsCache;
        private readonly ICached<List<SeasonStatistics>> _seriesStatsCache;

        public SeriesStatisticsService(ISeriesStatisticsRepository seriesStatisticsRepository,
                                       ISeriesService seriesService,
                                       IQualityProfileService qualityProfileService,
                                       ICacheManager cacheManager)
        {
            _seriesStatisticsRepository = seriesStatisticsRepository;
            _seriesService = seriesService;
            _qualityProfileService = qualityProfileService;
            _allStatsCache = cacheManager.GetCache<List<SeasonStatistics>>(GetType(), "all");
            _seriesStatsCache = cacheManager.GetCache<List<SeasonStatistics>>(GetType(), "series");
        }

        public List<SeriesStatistics> SeriesStatistics()
        {
            var seasonStatistics = _allStatsCache.Get(AllStatsKey, () => _seriesStatisticsRepository.SeriesStatistics());
            var seriesProfiles = _seriesService.GetAllSeriesQualityProfiles();
            var profiles = _qualityProfileService.All().ToDictionary(p => p.Id);

            return seasonStatistics
                .GroupBy(s => s.SeriesId)
                .Select(s =>
                {
                    var profileId = seriesProfiles.GetValueOrDefault(s.Key);
                    profiles.TryGetValue(profileId, out var profile);
                    return MapSeriesStatistics(s.ToList(), profile);
                })
                .ToList();
        }

        public SeriesStatistics SeriesStatistics(int seriesId, int qualityProfileId)
        {
            var stats = _seriesStatsCache.Get(GetSeriesKey(seriesId), () => _seriesStatisticsRepository.SeriesStatistics(seriesId));

            if (stats == null || stats.Count == 0)
            {
                return new SeriesStatistics();
            }

            var profile = _qualityProfileService.Get(qualityProfileId);

            return MapSeriesStatistics(stats, profile);
        }

        public void Handle(EpisodeImportedEvent message)
        {
            Invalidate(message.ImportedEpisode.SeriesId);
        }

        public void Handle(EpisodeFileDeletedEvent message)
        {
            Invalidate(message.EpisodeFile.SeriesId);
        }

        public void Handle(EpisodeFileAddedEvent message)
        {
            Invalidate(message.EpisodeFile.SeriesId);
        }

        public void Handle(SeriesDeletedEvent message)
        {
            _allStatsCache.Remove(AllStatsKey);

            foreach (var series in message.Series)
            {
                _seriesStatsCache.Remove(GetSeriesKey(series.Id));
            }
        }

        private void Invalidate(int seriesId)
        {
            _allStatsCache.Remove(AllStatsKey);
            _seriesStatsCache.Remove(GetSeriesKey(seriesId));
        }

        private static string GetSeriesKey(int seriesId)
        {
            return $"series-{seriesId}";
        }

        private SeriesStatistics MapSeriesStatistics(List<SeasonStatistics> seasonStatistics, QualityProfile profile)
        {
            var seriesStatistics = new SeriesStatistics
            {
                SeasonStatistics = seasonStatistics,
                SeriesId = seasonStatistics.First().SeriesId,
                EpisodeFileCount = seasonStatistics.Sum(s => s.EpisodeFileCount),
                EpisodeCount = seasonStatistics.Sum(s => s.EpisodeCount),
                TotalEpisodeCount = seasonStatistics.Sum(s => s.TotalEpisodeCount),
                SizeOnDisk = seasonStatistics.Sum(s => s.SizeOnDisk),
                ReleaseGroups = seasonStatistics.SelectMany(s => s.ReleaseGroups).Distinct().ToList(),
                EpisodeFileQualities = SortQualities(seasonStatistics.SelectMany(s => s.EpisodeFileQualities).Distinct().ToList(), profile)
            };

            var nextAiring = seasonStatistics.Where(s => s.NextAiring != null).MinBy(s => s.NextAiring);
            var previousAiring = seasonStatistics.Where(s => s.PreviousAiring != null).MaxBy(s => s.PreviousAiring);

            seriesStatistics.NextAiring = nextAiring?.NextAiring;
            seriesStatistics.PreviousAiring = previousAiring?.PreviousAiring;

            return seriesStatistics;
        }

        private static List<Quality> SortQualities(List<Quality> qualities, QualityProfile profile)
        {
            if (profile == null)
            {
                return qualities;
            }

            return qualities.OrderBy(q => profile.GetIndex(q.Id).Index).ToList();
        }
    }
}
