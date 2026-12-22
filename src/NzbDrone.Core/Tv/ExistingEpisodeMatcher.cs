using System;
using System.Collections.Generic;
using System.Linq;
using NzbDrone.Common.Extensions;

namespace NzbDrone.Core.Tv
{
    /// <summary>
    /// Finds the stored episode for each episode of the metadata source, by ID or else by date and title.
    /// Every stored episode is used at most once.
    /// </summary>
    public class ExistingEpisodeMatcher
    {
        private readonly List<Episode> _existingEpisodes;
        private readonly HashSet<Episode> _taken = new(ReferenceEqualityComparer.Instance);
        private readonly Dictionary<int, Queue<Episode>> _byTvdbId;
        private readonly Dictionary<string, Queue<Episode>> _byExternalId;
        private readonly Dictionary<(int SeasonNumber, string AirDate), List<Episode>> _byDate;
        private readonly HashSet<string> _remoteTitleKeys;

        public ExistingEpisodeMatcher(List<Episode> existingEpisodes, List<Episode> remoteEpisodes)
        {
            var remoteTvdbIds = remoteEpisodes.Select(e => e.TvdbId).Where(id => id > 0).ToHashSet();
            var remoteExternalIds = remoteEpisodes.Select(e => e.ExternalId).Where(id => id.IsNotNullOrWhiteSpace()).ToHashSet();

            _existingEpisodes = existingEpisodes;
            _byTvdbId = ToQueues(existingEpisodes.Where(e => e.TvdbId > 0), e => e.TvdbId);
            _byExternalId = ToQueues(existingEpisodes.Where(e => e.ExternalId.IsNotNullOrWhiteSpace()), e => e.ExternalId);

            // Sites often release several scenes on the same day. A scene that can still be found by its ID
            // must not be matched by date, or another scene would take over its file.
            _byDate = existingEpisodes.Where(e => !remoteTvdbIds.Contains(e.TvdbId) &&
                                                  (e.ExternalId.IsNullOrWhiteSpace() || !remoteExternalIds.Contains(e.ExternalId)))
                                      .GroupBy(e => (e.SeasonNumber, e.AirDate))
                                      .ToDictionary(g => g.Key, g => g.ToList());

            _remoteTitleKeys = remoteEpisodes.Select(GetTitleKey).ToHashSet();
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

            match ??= FindByDate(remoteEpisode);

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

        private Episode FindByDate(Episode remoteEpisode)
        {
            if (!_byDate.TryGetValue((remoteEpisode.SeasonNumber, remoteEpisode.AirDate), out var sameDateEpisodes))
            {
                return null;
            }

            var candidates = sameDateEpisodes.Where(e => !_taken.Contains(e)).ToList();
            var normalizedTitle = Parser.Parser.NormalizeEpisodeTitle(remoteEpisode.Title);

            if (normalizedTitle.IsNotNullOrWhiteSpace())
            {
                var titleMatch = candidates.FirstOrDefault(e => Parser.Parser.NormalizeEpisodeTitle(e.Title) == normalizedTitle);

                if (titleMatch != null)
                {
                    return titleMatch;
                }
            }

            // Fall back to the date alone only when it is unambiguous, this handles title changes at the metadata source.
            // A stored episode whose title matches another episode of the source is left for that one.
            var unmatched = candidates.Where(e => !_remoteTitleKeys.Contains(GetTitleKey(e))).ToList();

            return unmatched.Count == 1 ? unmatched[0] : null;
        }

        private static string GetTitleKey(Episode episode)
        {
            return $"{episode.SeasonNumber}|{episode.AirDate}|{Parser.Parser.NormalizeEpisodeTitle(episode.Title)}";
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
