using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using NLog;
using NzbDrone.Common.Extensions;
using NzbDrone.Core.Configuration;
using NzbDrone.Core.Datastore;
using NzbDrone.Core.MediaFiles;
using NzbDrone.Core.MediaFiles.Events;
using NzbDrone.Core.Messaging.Events;
using NzbDrone.Core.Tv.Events;

namespace NzbDrone.Core.Tv
{
    public interface IEpisodeService
    {
        Episode GetEpisode(int id);
        List<Episode> GetEpisodes(IEnumerable<int> ids);
        List<Episode> FindEpisodes(IEnumerable<int> ids);
        Episode FindEpisode(int seriesId, int absoluteEpisodeNumber);
        Episode FindEpisodeByTvdbId(int seriesId, int tvdbId);
        Episode FindEpisodeByTitle(int seriesId, int seasonNumber, string releaseTitle);
        Episode MatchEpisodeByReleaseTokens(IEnumerable<Episode> candidates, string releaseTokens);
        Episode MatchEpisodeByImportFileName(IEnumerable<Episode> candidates, string filePath, string downloadClientTitle = null);
        Episode FindEpisode(int seriesId, string date, string part);
        Episode FindByExternalId(string externalId);
        List<Episode> GetEpisodeBySeries(int seriesId);
        List<Episode> GetEpisodesBySeries(List<int> seriesIds);
        List<Episode> GetEpisodesBySeason(int seriesId, int seasonNumber);
        List<Episode> EpisodesWithFiles(int seriesId);
        PagingSpec<Episode> GetEpisodesPaged(PagingSpec<Episode> pagingSpec, int seriesId, EpisodePagedFilter filter);
        List<EpisodeOrder> GetEpisodeOrder(int seriesId, EpisodePagedFilter filter, string sortKey, SortDirection sortDirection);
        int GetMaxEpisodeRuntime(int seriesId);
        PagingSpec<Episode> EpisodesWithoutFiles(PagingSpec<Episode> pagingSpec);
        List<Episode> GetEpisodesByFileId(int episodeFileId);
        void UpdateEpisode(Episode episode);
        void SetEpisodeMonitored(int episodeId, bool monitored);
        void SetMonitored(IEnumerable<int> ids, bool monitored);
        void UpdateEpisodes(List<Episode> episodes);
        void UpdateLastSearchTime(List<Episode> episodes);
        List<Episode> EpisodesBetweenDates(DateTime start, DateTime end, bool includeUnmonitored);
        void InsertMany(List<Episode> episodes);
        void UpdateMany(List<Episode> episodes);
        void DeleteMany(List<Episode> episodes);
        void SetEpisodeMonitoredBySeason(int seriesId, int seasonNumber, bool monitored);
    }

    public class EpisodeService : IEpisodeService,
                                  IHandle<EpisodeFileDeletedEvent>,
                                  IHandle<EpisodeFileAddedEvent>,
                                  IHandleAsync<SeriesDeletedEvent>
    {
        private readonly IEpisodeRepository _episodeRepository;
        private readonly IConfigService _configService;
        private readonly Logger _logger;

        public EpisodeService(IEpisodeRepository episodeRepository, IConfigService configService, Logger logger)
        {
            _episodeRepository = episodeRepository;
            _configService = configService;
            _logger = logger;
        }

        public Episode GetEpisode(int id)
        {
            return _episodeRepository.Get(id);
        }

        public List<Episode> GetEpisodes(IEnumerable<int> ids)
        {
            return _episodeRepository.Get(ids).ToList();
        }

        public List<Episode> FindEpisodes(IEnumerable<int> ids)
        {
            var idList = ids.Distinct().ToList();

            if (idList.Empty())
            {
                return new List<Episode>();
            }

            return _episodeRepository.FindByIds(ids);
        }

        public Episode FindEpisode(int seriesId, int absoluteEpisodeNumber)
        {
            return _episodeRepository.Find(seriesId, absoluteEpisodeNumber);
        }

        public Episode FindEpisode(int seriesId, string date, string part)
        {
            return FindOneByAirDate(seriesId, date, part);
        }

        public Episode FindEpisodeByTvdbId(int seriesId, int tvdbId)
        {
            return _episodeRepository.FindByTvdbId(seriesId, tvdbId);
        }

        public Episode FindByExternalId(string externalId)
        {
            return _episodeRepository.FindByExternalId(externalId);
        }

        public List<Episode> GetEpisodeBySeries(int seriesId)
        {
            return _episodeRepository.GetEpisodes(seriesId).ToList();
        }

        public List<Episode> GetEpisodesBySeries(List<int> seriesIds)
        {
            return _episodeRepository.GetEpisodesBySeriesIds(seriesIds).ToList();
        }

        public List<Episode> GetEpisodesBySeason(int seriesId, int seasonNumber)
        {
            return _episodeRepository.GetEpisodes(seriesId, seasonNumber);
        }

        public Episode FindEpisodeByTitle(int seriesId, int seasonNumber, string releaseTitle)
        {
            // TODO: can replace this search mechanism with something smarter/faster/better
            var normalizedReleaseTitle = Parser.Parser.NormalizeEpisodeTitle(releaseTitle);
            var cleanNormalizedReleaseTitle = Parser.Parser.CleanSeriesTitle(normalizedReleaseTitle);
            var episodes = _episodeRepository.GetEpisodes(seriesId, seasonNumber);

            var possibleMatches = episodes.SelectMany(
                episode => new[]
                {
                    new
                    {
                        Position = normalizedReleaseTitle.IndexOf(Parser.Parser.NormalizeEpisodeTitle(episode.Title), StringComparison.CurrentCultureIgnoreCase),
                        Length = Parser.Parser.NormalizeEpisodeTitle(episode.Title).Length,
                        Episode = episode
                    },
                    new
                    {
                        Position = cleanNormalizedReleaseTitle.IndexOf(Parser.Parser.CleanSeriesTitle(Parser.Parser.NormalizeEpisodeTitle(episode.Title)), StringComparison.CurrentCultureIgnoreCase),
                        Length = Parser.Parser.NormalizeEpisodeTitle(episode.Title).Length,
                        Episode = episode
                    }
                });

            var matches = possibleMatches
                                .Where(e => e.Episode.Title.Length > 0 && e.Position >= 0)
                                .OrderBy(e => e.Position)
                                .ThenByDescending(e => e.Length)
                                .ToList();

            if (matches.Any())
            {
                return matches.First().Episode;
            }

            return null;
        }

        public Episode MatchEpisodeByReleaseTokens(IEnumerable<Episode> candidates, string releaseTokens)
        {
            var candidateList = candidates?.ToList() ?? new List<Episode>();

            if (candidateList.Empty() || releaseTokens.IsNullOrWhiteSpace())
            {
                return null;
            }

            var parsedEpisodeTitle = Parser.Parser.NormalizeEpisodeTitle(releaseTokens);
            var matches = MatchEpisodes(parsedEpisodeTitle, candidateList);

            if (matches.Count == 1)
            {
                return matches.First();
            }

            if (matches.Count > 1)
            {
                _logger.Debug("Scene title matching returned multiple episodes. Release: {0}. Matches: {1}. Rejecting to prevent incorrect download.",
                    releaseTokens,
                    matches.Count);
            }

            return null;
        }

        public Episode MatchEpisodeByImportFileName(IEnumerable<Episode> candidates, string filePath, string downloadClientTitle = null)
        {
            var candidateList = candidates?.ToList() ?? new List<Episode>();

            if (candidateList.Empty() || filePath.IsNullOrWhiteSpace())
            {
                return null;
            }

            var releaseTokens = GetReleaseTokensForImport(filePath, downloadClientTitle);
            var matchedEpisode = MatchEpisodeByReleaseTokens(candidateList, releaseTokens);

            if (matchedEpisode != null)
            {
                return matchedEpisode;
            }

            var normalizedFileName = Parser.Parser.NormalizeEpisodeTitle(Path.GetFileNameWithoutExtension(filePath));

            if (normalizedFileName.IsNotNullOrWhiteSpace())
            {
                var exactMatches = candidateList
                    .Where(e => e.Title.IsNotNullOrWhiteSpace() &&
                                Parser.Parser.NormalizeEpisodeTitle(e.Title).Equals(normalizedFileName))
                    .ToList();

                if (exactMatches.Count == 1)
                {
                    return exactMatches.First();
                }
            }

            return MatchEpisodeByLongestCommonSubstring(candidateList, normalizedFileName);
        }

        public List<Episode> EpisodesWithFiles(int seriesId)
        {
            return _episodeRepository.EpisodesWithFiles(seriesId);
        }

        public PagingSpec<Episode> GetEpisodesPaged(PagingSpec<Episode> pagingSpec, int seriesId, EpisodePagedFilter filter)
        {
            return _episodeRepository.GetEpisodesPaged(pagingSpec, seriesId, filter);
        }

        public List<EpisodeOrder> GetEpisodeOrder(int seriesId, EpisodePagedFilter filter, string sortKey, SortDirection sortDirection)
        {
            return _episodeRepository.GetEpisodeOrder(seriesId, filter, sortKey, sortDirection);
        }

        public int GetMaxEpisodeRuntime(int seriesId)
        {
            return _episodeRepository.GetMaxEpisodeRuntime(seriesId);
        }

        public PagingSpec<Episode> EpisodesWithoutFiles(PagingSpec<Episode> pagingSpec)
        {
            var episodeResult = _episodeRepository.EpisodesWithoutFiles(pagingSpec, true);

            return episodeResult;
        }

        public List<Episode> GetEpisodesByFileId(int episodeFileId)
        {
            return _episodeRepository.GetEpisodeByFileId(episodeFileId);
        }

        public void UpdateEpisode(Episode episode)
        {
            _episodeRepository.Update(episode);
        }

        public void SetEpisodeMonitored(int episodeId, bool monitored)
        {
            var episode = _episodeRepository.Get(episodeId);
            _episodeRepository.SetMonitoredFlat(episode, monitored);

            _logger.Debug("Monitored flag for Episode:{0} was set to {1}", episodeId, monitored);
        }

        public void SetMonitored(IEnumerable<int> ids, bool monitored)
        {
            _episodeRepository.SetMonitored(ids, monitored);
        }

        public void SetEpisodeMonitoredBySeason(int seriesId, int seasonNumber, bool monitored)
        {
            _episodeRepository.SetMonitoredBySeason(seriesId, seasonNumber, monitored);
        }

        public void UpdateEpisodes(List<Episode> episodes)
        {
            _episodeRepository.UpdateMany(episodes);
        }

        public void UpdateLastSearchTime(List<Episode> episodes)
        {
            _episodeRepository.SetFields(episodes, e => e.LastSearchTime);
        }

        public List<Episode> EpisodesBetweenDates(DateTime start, DateTime end, bool includeUnmonitored)
        {
            var episodes = _episodeRepository.EpisodesBetweenDates(start.ToUniversalTime(), end.ToUniversalTime(), includeUnmonitored);

            return episodes;
        }

        public void InsertMany(List<Episode> episodes)
        {
            _episodeRepository.InsertMany(episodes);
        }

        public void UpdateMany(List<Episode> episodes)
        {
            _episodeRepository.UpdateMany(episodes);
        }

        public void DeleteMany(List<Episode> episodes)
        {
            _episodeRepository.DeleteMany(episodes);
        }

        public void HandleAsync(SeriesDeletedEvent message)
        {
            var episodes = _episodeRepository.GetEpisodesBySeriesIds(message.Series.Select(s => s.Id).ToList());
            _episodeRepository.DeleteMany(episodes);
        }

        public void Handle(EpisodeFileDeletedEvent message)
        {
            foreach (var episode in GetEpisodesByFileId(message.EpisodeFile.Id))
            {
                _logger.Debug("Detaching episode {0} from file.", episode.Id);

                var unmonitorForReason = message.Reason != DeleteMediaFileReason.Upgrade &&
                                         message.Reason != DeleteMediaFileReason.ManualOverride;

                _episodeRepository.ClearFileId(episode, unmonitorForReason && _configService.AutoUnmonitorPreviouslyDownloadedEpisodes);
            }
        }

        public void Handle(EpisodeFileAddedEvent message)
        {
            foreach (var episode in message.EpisodeFile.Episodes.Value)
            {
                _episodeRepository.SetFileId(episode, message.EpisodeFile.Id);
                _logger.Debug("Linking [{0}] > [{1}]", message.EpisodeFile.RelativePath, episode);
            }
        }

        private Episode FindOneByAirDate(int seriesId, string date, string releaseTokens)
        {
            var episodes = _episodeRepository.Find(seriesId, date);

            if (!episodes.Any())
            {
                return null;
            }

            if (episodes.Count == 1)
            {
                return episodes.First();
            }

            // Multiple episodes found for the same date - require definitive matching
            _logger.Debug("Multiple episodes found for date {0}. Episodes: {1}. Attempting scene title matching.", date, episodes.Count);

            var parsedEpisodeTitle = Parser.Parser.NormalizeEpisodeTitle(releaseTokens);

            if (parsedEpisodeTitle.IsNotNullOrWhiteSpace())
            {
                var matches = MatchEpisodes(parsedEpisodeTitle, episodes);

                if (matches.Count == 1)
                {
                    _logger.Debug("Successfully matched release to single episode using scene title. Episode: {0}", matches.First());
                    return matches.First();
                }

                if (matches.Count > 1)
                {
                    _logger.Debug("Scene title matching returned multiple episodes for date {0}. Release: {1}. Matches: {2}. Rejecting to prevent incorrect download.",
                        date,
                        releaseTokens,
                        matches.Count);
                    return null;
                }

                _logger.Debug("Scene title matching found no matches for date {0}. Release: {1}. Episodes available: {2}. Rejecting to prevent incorrect download.",
                    date,
                    releaseTokens,
                    string.Join(", ", episodes.Select(e => $"'{e.Title}'")));
                return null;
            }

            _logger.Debug("No scene title available for matching multiple episodes on date {0}. Release: {1}. Episodes: {2}. Rejecting to prevent incorrect download.",
                date,
                releaseTokens,
                episodes.Count);
            return null;
        }

        private List<Episode> MatchEpisodes(string parsedEpisodeTitle, List<Episode> episodes, int matchLevel = 0)
        {
            var matches = new List<Episode>();

            foreach (var episode in episodes)
            {
                var cleanTitle = episode.Title.IsNotNullOrWhiteSpace() ? Parser.Parser.NormalizeEpisodeTitle(episode.Title) : string.Empty;

                // If parsed title matches title, consider a match
                if (cleanTitle.IsNotNullOrWhiteSpace() && parsedEpisodeTitle.Equals(cleanTitle))
                {
                    matches.Add(episode);
                    continue;
                }

                // Check for character substitution and punctuation differences
                if (cleanTitle.IsNotNullOrWhiteSpace() && parsedEpisodeTitle.Replace(" ", "").Equals(cleanTitle.Replace(" ", "")))
                {
                    matches.Add(episode);
                    continue;
                }

                // Check if episode title is contained within the parsed release title (handles performer names + title)
                if (cleanTitle.IsNotNullOrWhiteSpace() && parsedEpisodeTitle.Contains(cleanTitle))
                {
                    matches.Add(episode);
                    continue;
                }

                // Check with punctuation normalization (. vs - vs space)
                if (cleanTitle.IsNotNullOrWhiteSpace())
                {
                    var normalizedParsed = parsedEpisodeTitle.Replace(".", " ").Replace("-", " ").Replace("  ", " ").Trim();
                    var normalizedClean = cleanTitle.Replace(".", " ").Replace("-", " ").Replace("  ", " ").Trim();

                    if (normalizedParsed.Contains(normalizedClean) || normalizedClean.Contains(normalizedParsed))
                    {
                        matches.Add(episode);
                        continue;
                    }
                }

                if (matchLevel > 2)
                {
                    continue;
                }

                var cleanPerformers = episode.Actors.Select(a => Parser.Parser.NormalizeEpisodeTitle(a.Name))
                                                    .Where(x => x.IsNotNullOrWhiteSpace());

                if (cleanPerformers.Empty())
                {
                    continue;
                }

                // If parsed title matches performer, consider a match
                if (cleanPerformers.Any(p => p.IsNotNullOrWhiteSpace() && parsedEpisodeTitle.Equals(p)))
                {
                    matches.Add(episode);
                    continue;
                }

                if (matchLevel > 1)
                {
                    continue;
                }

                var cleanFemalePerformers = episode.Actors.Where(a => a.Gender == Gender.Female)
                                                          .Select(a => Parser.Parser.NormalizeEpisodeTitle(a.Name))
                                                          .Where(x => x.IsNotNullOrWhiteSpace()).ToList();

                if (cleanTitle.IsNotNullOrWhiteSpace())
                {
                    // If parsed title contains a performer and the title then consider a match
                    if (cleanPerformers.Any(x => parsedEpisodeTitle.Contains(x)) && parsedEpisodeTitle.Contains(cleanTitle))
                    {
                        matches.Add(episode);
                        continue;
                    }
                }

                if (matchLevel > 0)
                {
                    continue;
                }

                // If all female performers are in title, consider a match
                if (cleanFemalePerformers.Any() && cleanFemalePerformers.All(x => parsedEpisodeTitle.Contains(x)))
                {
                    matches.Add(episode);
                    continue;
                }
            }

            // Recursively refine matches if too many found
            if (matches.Count > 1 && matchLevel < 2)
            {
                matches = MatchEpisodes(parsedEpisodeTitle, matches, matchLevel + 1);
            }

            return matches;
        }

        private static string GetReleaseTokensForImport(string filePath, string downloadClientTitle)
        {
            var parsedInfo = Parser.Parser.ParsePath(filePath);

            if (parsedInfo?.ReleaseTokens.IsNotNullOrWhiteSpace() == true)
            {
                return parsedInfo.ReleaseTokens;
            }

            if (parsedInfo?.ReleaseTitle.IsNotNullOrWhiteSpace() == true)
            {
                return parsedInfo.ReleaseTitle;
            }

            if (downloadClientTitle.IsNotNullOrWhiteSpace())
            {
                return downloadClientTitle;
            }

            return Path.GetFileNameWithoutExtension(filePath);
        }

        private Episode MatchEpisodeByLongestCommonSubstring(List<Episode> candidates, string normalizedFileName)
        {
            const int minSubstringLength = 5;

            if (normalizedFileName.IsNullOrWhiteSpace())
            {
                return null;
            }

            Episode bestMatch = null;
            var bestLength = 0;
            var tie = false;

            foreach (var episode in candidates)
            {
                if (episode.Title.IsNullOrWhiteSpace())
                {
                    continue;
                }

                var normalizedTitle = Parser.Parser.NormalizeEpisodeTitle(episode.Title);
                var length = normalizedFileName.LongestCommonSubstringLength(normalizedTitle);

                if (length > bestLength)
                {
                    bestLength = length;
                    bestMatch = episode;
                    tie = false;
                }
                else if (length == bestLength && length > 0)
                {
                    tie = true;
                }
            }

            if (bestMatch == null || tie || bestLength < minSubstringLength)
            {
                return null;
            }

            return bestMatch;
        }
    }
}
