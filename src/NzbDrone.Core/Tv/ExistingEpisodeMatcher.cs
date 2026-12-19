using System;
using System.Collections.Generic;
using System.Linq;
using NzbDrone.Common.Extensions;

namespace NzbDrone.Core.Tv
{
    /// <summary>
    /// Finds the stored episode for each episode of the metadata source, by ID or else by date.
    /// Every stored episode is used at most once.
    /// </summary>
    public class ExistingEpisodeMatcher
    {
        private readonly List<Episode> _existingEpisodes;
        private readonly HashSet<Episode> _taken = new (ReferenceEqualityComparer.Instance);
        private readonly Dictionary<int, Queue<Episode>> _byTvdbId;
        private readonly Dictionary<string, Queue<Episode>> _byExternalId;
        private readonly Dictionary<(int SeasonNumber, string AirDate), Queue<Episode>> _byDate;

        public ExistingEpisodeMatcher(List<Episode> existingEpisodes, List<Episode> remoteEpisodes)
        {
            var remoteTvdbIds = remoteEpisodes.Select(e => e.TvdbId).Where(id => id > 0).ToHashSet();
            var remoteExternalIds = remoteEpisodes.Select(e => e.ExternalId).Where(id => id.IsNotNullOrWhiteSpace()).ToHashSet();

            _existingEpisodes = existingEpisodes;
            _byTvdbId = ToQueues(existingEpisodes.Where(e => e.TvdbId > 0), e => e.TvdbId);
            _byExternalId = ToQueues(existingEpisodes.Where(e => e.ExternalId.IsNotNullOrWhiteSpace()), e => e.ExternalId);

            // Sites often release several scenes on the same day. A scene that can still be found by its ID
            // must not be matched by date, or another scene would take over its file.
            _byDate = ToQueues(existingEpisodes.Where(e => !remoteTvdbIds.Contains(e.TvdbId) &&
                                                           (e.ExternalId.IsNullOrWhiteSpace() || !remoteExternalIds.Contains(e.ExternalId))),
                               e => (e.SeasonNumber, e.AirDate));
        }

        public Episode Take(Episode remoteEpisode)
        {
            Episode match = null;

            if (remoteEpisode.TvdbId > 0)
            {
                match = FindFirst(_byTvdbId, remoteEpisode.TvdbId);
            }

            if (match == null && remoteEpisode.ExternalId.IsNotNullOrWhiteSpace())
            {
                match = FindFirst(_byExternalId, remoteEpisode.ExternalId);
            }

            match ??= FindFirst(_byDate, (remoteEpisode.SeasonNumber, remoteEpisode.AirDate));

            if (match != null)
            {
                _taken.Add(match);
            }

            return match;
        }

        public List<Episode> GetRemaining()
        {
            return _existingEpisodes.Where(e => !_taken.Contains(e)).ToList();
        }

        private static Dictionary<TKey, Queue<Episode>> ToQueues<TKey>(IEnumerable<Episode> episodes, Func<Episode, TKey> getKey)
        {
            return episodes.GroupBy(getKey).ToDictionary(g => g.Key, g => new Queue<Episode>(g));
        }

        private Episode FindFirst<TKey>(Dictionary<TKey, Queue<Episode>> episodesByKey, TKey key)
        {
            if (!episodesByKey.TryGetValue(key, out var episodes))
            {
                return null;
            }

            while (episodes.TryPeek(out var episode))
            {
                if (!_taken.Contains(episode))
                {
                    return episode;
                }

                // Already matched through another key
                episodes.Dequeue();
            }

            return null;
        }
    }
}
