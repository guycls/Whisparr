using System;
using System.Collections.Generic;
using System.Linq;
using Dapper;
using NLog;
using NzbDrone.Core.Datastore;
using NzbDrone.Core.Languages;
using NzbDrone.Core.MediaFiles;
using NzbDrone.Core.Messaging.Events;
using NzbDrone.Core.Qualities;

namespace NzbDrone.Core.Tv
{
    public interface IEpisodeRepository : IBasicRepository<Episode>
    {
        Episode Find(int seriesId, int absoluteEpisodeNumber);
        List<Episode> Find(int seriesId, string date);
        List<Episode> FindByIds(IEnumerable<int> ids);
        Episode FindByTvdbId(int seriesId, int tvdbId);
        Episode FindByExternalId(string externalId);
        List<Episode> GetEpisodes(int seriesId);
        List<Episode> GetEpisodes(int seriesId, int seasonNumber);
        List<Episode> GetEpisodesBySeriesIds(List<int> seriesIds);
        List<Episode> GetEpisodeByFileId(int fileId);
        List<Episode> EpisodesWithFiles(int seriesId);
        PagingSpec<Episode> GetEpisodesPaged(PagingSpec<Episode> pagingSpec, int seriesId, EpisodePagedFilter filter);
        List<EpisodeOrder> GetEpisodeOrder(int seriesId, EpisodePagedFilter filter, string sortKey, SortDirection sortDirection);
        int GetMaxEpisodeRuntime(int seriesId);
        PagingSpec<Episode> EpisodesWithoutFiles(PagingSpec<Episode> pagingSpec, bool includeSpecials);
        PagingSpec<Episode> EpisodesWhereCutoffUnmet(PagingSpec<Episode> pagingSpec, List<QualitiesBelowCutoff> qualitiesBelowCutoff, List<LanguagesBelowCutoff> languagesBelowCutoff, bool includeSpecials);
        List<Episode> EpisodesBetweenDates(DateTime startDate, DateTime endDate, bool includeUnmonitored);
        void SetMonitoredFlat(Episode episode, bool monitored);
        void SetMonitoredBySeason(int seriesId, int seasonNumber, bool monitored);
        void SetMonitored(IEnumerable<int> ids, bool monitored);
        void SetFileId(Episode episode, int fileId);
        void ClearFileId(Episode episode, bool unmonitor);
    }

    public class EpisodeRepository : BasicRepository<Episode>, IEpisodeRepository
    {
        private readonly Logger _logger;

        public EpisodeRepository(IMainDatabase database, IEventAggregator eventAggregator, Logger logger)
            : base(database, eventAggregator)
        {
            _logger = logger;
        }

        protected override IEnumerable<Episode> PagedQuery(SqlBuilder builder) =>
            _database.QueryJoined<Episode, Series>(builder, (episode, series) =>
            {
                episode.Series = series;
                return episode;
            });

        public Episode Find(int seriesId, int absoluteEpisodeNumber)
        {
            return Query(s => s.SeriesId == seriesId && s.AbsoluteEpisodeNumber == absoluteEpisodeNumber)
                        .SingleOrDefault();
        }

        public List<Episode> Find(int seriesId, string date)
        {
            return Query(s => s.SeriesId == seriesId && s.AirDate == date).ToList();
        }

        public List<Episode> FindByIds(IEnumerable<int> ids)
        {
            var idList = ids.Distinct().ToList();

            if (!idList.Any())
            {
                return new List<Episode>();
            }

            return Query(e => idList.Contains(e.Id));
        }

        public Episode FindByTvdbId(int seriesId, int tvdbId)
        {
            return Query(e => e.SeriesId == seriesId && e.TvdbId == tvdbId).FirstOrDefault();
        }

        public Episode FindByExternalId(string externalId)
        {
            // Normalize to lowercase before querying since external IDs are stored lowercase
            externalId = externalId.ToLowerInvariant();

            var episodes = Query(e => e.ExternalId == externalId).ToList();

            if (episodes.Count > 1)
            {
                _logger.Warn("Multiple episodes found with external ID '{0}', skipping automatic match to require manual import", externalId);
                return null;
            }

            return episodes.SingleOrDefault();
        }

        public List<Episode> GetEpisodes(int seriesId)
        {
            return Query(s => s.SeriesId == seriesId).ToList();
        }

        public List<Episode> GetEpisodes(int seriesId, int seasonNumber)
        {
            return Query(s => s.SeriesId == seriesId && s.SeasonNumber == seasonNumber).ToList();
        }

        public List<Episode> GetEpisodesBySeriesIds(List<int> seriesIds)
        {
            return Query(s => seriesIds.Contains(s.SeriesId)).ToList();
        }

        public List<Episode> GetEpisodeByFileId(int fileId)
        {
            return Query(e => e.EpisodeFileId == fileId).ToList();
        }

        public List<Episode> EpisodesWithFiles(int seriesId)
        {
            var builder = Builder()
                .Join<Episode, EpisodeFile>((e, ef) => e.EpisodeFileId == ef.Id)
                .Where<Episode>(e => e.SeriesId == seriesId);

            return _database.QueryJoined<Episode, EpisodeFile>(
                builder,
                (episode, episodeFile) =>
                {
                    episode.EpisodeFile = episodeFile;
                    return episode;
                }).ToList();
        }

        public PagingSpec<Episode> GetEpisodesPaged(PagingSpec<Episode> pagingSpec, int seriesId, EpisodePagedFilter filter)
        {
            var countBuilder = BuildEpisodesPagedBuilder(seriesId, filter);
            pagingSpec.TotalRecords = GetPagedRecordCount(countBuilder.SelectCountDistinct<Episode>(x => x.Id), pagingSpec);

            var recordsBuilder = BuildEpisodesPagedBuilder(seriesId, filter);

            if (!filter.RequiresEpisodeFileJoin)
            {
                recordsBuilder = recordsBuilder.LeftJoin<Episode, EpisodeFile>((e, ef) => e.EpisodeFileId == ef.Id);
            }

            pagingSpec.Records = GetStablePagedEpisodeRecords(recordsBuilder, pagingSpec);

            return pagingSpec;
        }

        public List<EpisodeOrder> GetEpisodeOrder(int seriesId, EpisodePagedFilter filter, string sortKey, SortDirection sortDirection)
        {
            var builder = BuildOrderedEpisodeBuilder(seriesId, filter, sortKey, sortDirection);
            builder.Select("\"Episodes\".\"Id\" AS \"Id\", \"Episodes\".\"Title\" AS \"Title\", \"Episodes\".\"Monitored\" AS \"Monitored\", \"Episodes\".\"EpisodeFileId\" AS \"EpisodeFileId\"");

            var sql = builder.AddTemplate("SELECT /**select**/ FROM \"Episodes\" /**join**/ /**innerjoin**/ /**leftjoin**/ /**where**/ /**groupby**/ /**having**/ /**orderby**/");

            return _database.Query<EpisodeOrder>(sql.RawSql, sql.Parameters).ToList();
        }

        private List<Episode> GetStablePagedEpisodeRecords(SqlBuilder builder, PagingSpec<Episode> pagingSpec)
        {
            AddFilters(builder, pagingSpec);
            builder.OrderBy(BuildEpisodeOrderBy(pagingSpec.SortKey, pagingSpec.SortDirection, pagingSpec.Page, pagingSpec.PageSize));

            return QueryWithEpisodeFile(builder).ToList();
        }

        private SqlBuilder BuildOrderedEpisodeBuilder(int seriesId, EpisodePagedFilter filter, string sortKey, SortDirection sortDirection)
        {
            var builder = BuildEpisodesPagedBuilder(seriesId, filter);

            if (!filter.RequiresEpisodeFileJoin)
            {
                builder = builder.LeftJoin<Episode, EpisodeFile>((e, ef) => e.EpisodeFileId == ef.Id);
            }

            return builder.OrderBy(BuildEpisodeOrderBy(sortKey, sortDirection, 0, 0));
        }

        private static string BuildEpisodeOrderBy(string sortKey, SortDirection sortDirection, int page, int pageSize)
        {
            var resolvedSortKey = TableMapping.Mapper.GetSortKey(string.IsNullOrWhiteSpace(sortKey) ? "Id" : sortKey);
            var direction = sortDirection == SortDirection.Descending ? "DESC" : "ASC";
            var table = string.IsNullOrWhiteSpace(resolvedSortKey.Table) ? "Episodes" : resolvedSortKey.Table;
            var orderBy = $"\"{table}\".\"{resolvedSortKey.Column}\" {direction}, \"Episodes\".\"Id\" ASC";

            if (pageSize <= 0)
            {
                return orderBy;
            }

            var pagingOffset = Math.Max(page - 1, 0) * pageSize;

            return $"{orderBy} LIMIT {pageSize} OFFSET {pagingOffset}";
        }

        private SqlBuilder BuildEpisodesPagedBuilder(int seriesId, EpisodePagedFilter filter)
        {
            var builder = Builder()
                .Where<Episode>(e => e.SeriesId == seriesId);

            if (filter.RequiresEpisodeFileJoin)
            {
                builder = builder.LeftJoin<Episode, EpisodeFile>((e, ef) => e.EpisodeFileId == ef.Id);
            }

            ApplyMonitorStatusFilter(builder, filter.MonitorStatus);

            if (filter.RequiresRuntimeFilter)
            {
                var runtimeMax = filter.RuntimeMaxMinutes ?? int.MaxValue;
                builder = builder.Where(
                    "\"Episodes\".\"Runtime\" >= @runtimeMin AND \"Episodes\".\"Runtime\" <= @runtimeMax",
                    new { runtimeMin = filter.RuntimeMinMinutes, runtimeMax });
            }

            var qualityClause = EpisodeQualityFilter.BuildWhereClause(filter.QualityMinIndex, filter.QualityMaxIndex);

            if (qualityClause != null)
            {
                builder = builder.Where(qualityClause);
            }

            return builder;
        }

        private IEnumerable<Episode> QueryWithEpisodeFile(SqlBuilder builder)
        {
            return _database.QueryJoined<Episode, EpisodeFile>(
                builder,
                (episode, episodeFile) =>
                {
                    if (episodeFile != null && episodeFile.Id > 0)
                    {
                        episode.EpisodeFile = episodeFile;
                    }

                    return episode;
                });
        }

        public int GetMaxEpisodeRuntime(int seriesId)
        {
            using (var conn = _database.OpenConnection())
            {
                if (_database.DatabaseType == DatabaseType.PostgreSQL)
                {
                    return conn.ExecuteScalar<int?>(
                        "SELECT MAX(COALESCE(\"Runtime\", 0)) FROM \"Episodes\" WHERE \"SeriesId\" = @seriesId",
                        new { seriesId }) ?? 0;
                }

                return conn.ExecuteScalar<int?>(
                    "SELECT MAX(COALESCE(Runtime, 0)) FROM Episodes WHERE SeriesId = @seriesId",
                    new { seriesId }) ?? 0;
            }
        }

        private static void ApplyMonitorStatusFilter(SqlBuilder builder, string monitorStatus)
        {
            switch (monitorStatus?.ToLowerInvariant())
            {
                case "monitored":
                    builder.Where("\"Episodes\".\"Monitored\" = @monitored", new { monitored = true });
                    break;
                case "unmonitored":
                    builder.Where("\"Episodes\".\"Monitored\" = @monitored", new { monitored = false });
                    break;
                case "downloaded":
                    builder.Where("\"Episodes\".\"EpisodeFileId\" != 0");
                    break;
                case "missing":
                    builder.Where(
                        "\"Episodes\".\"Monitored\" = @monitored AND \"Episodes\".\"EpisodeFileId\" = 0",
                        new { monitored = true });
                    break;
            }
        }

        public PagingSpec<Episode> EpisodesWithoutFiles(PagingSpec<Episode> pagingSpec, bool includeSpecials)
        {
            var currentTime = DateTime.UtcNow;
            var startingSeasonNumber = 1;

            if (includeSpecials)
            {
                startingSeasonNumber = 0;
            }

            pagingSpec.Records = GetPagedRecords(EpisodesWithoutFilesBuilder(currentTime, startingSeasonNumber), pagingSpec, PagedQuery);
            pagingSpec.TotalRecords = GetPagedRecordCount(EpisodesWithoutFilesBuilder(currentTime, startingSeasonNumber).SelectCountDistinct<Episode>(x => x.Id), pagingSpec);

            return pagingSpec;
        }

        public PagingSpec<Episode> EpisodesWhereCutoffUnmet(PagingSpec<Episode> pagingSpec, List<QualitiesBelowCutoff> qualitiesBelowCutoff, List<LanguagesBelowCutoff> languagesBelowCutoff, bool includeSpecials)
        {
            var startingSeasonNumber = 1;

            if (includeSpecials)
            {
                startingSeasonNumber = 0;
            }

            pagingSpec.Records = GetPagedRecords(EpisodesWhereCutoffUnmetBuilder(qualitiesBelowCutoff, languagesBelowCutoff, startingSeasonNumber), pagingSpec, PagedQuery);

            var countTemplate = $"SELECT COUNT(*) FROM (SELECT /**select**/ FROM \"{TableMapping.Mapper.TableNameMapping(typeof(Episode))}\" /**join**/ /**innerjoin**/ /**leftjoin**/ /**where**/ /**groupby**/ /**having**/) AS \"Inner\"";
            pagingSpec.TotalRecords = GetPagedRecordCount(EpisodesWhereCutoffUnmetBuilder(qualitiesBelowCutoff, languagesBelowCutoff, startingSeasonNumber).Select(typeof(Episode)), pagingSpec, countTemplate);

            return pagingSpec;
        }

        public List<Episode> EpisodesBetweenDates(DateTime startDate, DateTime endDate, bool includeUnmonitored)
        {
            var builder = Builder().Where<Episode>(rg => rg.AirDateUtc >= startDate && rg.AirDateUtc <= endDate);

            if (!includeUnmonitored)
            {
                builder = builder.Where<Episode>(e => e.Monitored == true)
                    .Join<Episode, Series>((l, r) => l.SeriesId == r.Id)
                    .Where<Series>(e => e.Monitored == true);
            }

            return Query(builder);
        }

        public void SetMonitoredFlat(Episode episode, bool monitored)
        {
            episode.Monitored = monitored;
            SetFields(episode, p => p.Monitored);

            ModelUpdated(episode, true);
        }

        public void SetMonitoredBySeason(int seriesId, int seasonNumber, bool monitored)
        {
            using (var conn = _database.OpenConnection())
            {
                conn.Execute("UPDATE \"Episodes\" SET \"Monitored\" = @monitored WHERE \"SeriesId\" = @seriesId AND \"SeasonNumber\" = @seasonNumber AND \"Monitored\" != @monitored",
                    new { seriesId = seriesId, seasonNumber = seasonNumber, monitored = monitored });
            }
        }

        public void SetMonitored(IEnumerable<int> ids, bool monitored)
        {
            var episodes = ids.Select(x => new Episode { Id = x, Monitored = monitored }).ToList();
            SetFields(episodes, p => p.Monitored);
        }

        public void SetFileId(Episode episode, int fileId)
        {
            episode.EpisodeFileId = fileId;

            SetFields(episode, ep => ep.EpisodeFileId);

            ModelUpdated(episode, true);
        }

        public void ClearFileId(Episode episode, bool unmonitor)
        {
            episode.EpisodeFileId = 0;
            episode.Monitored &= !unmonitor;

            SetFields(episode, ep => ep.EpisodeFileId, ep => ep.Monitored);

            ModelUpdated(episode, true);
        }

        private SqlBuilder EpisodesWithoutFilesBuilder(DateTime currentTime, int startingSeasonNumber) => Builder()
            .Join<Episode, Series>((l, r) => l.SeriesId == r.Id)
            .Where<Episode>(f => f.EpisodeFileId == 0)
            .Where<Episode>(f => f.SeasonNumber >= startingSeasonNumber)
            .Where(BuildAirDateUtcCutoffWhereClause(currentTime));

        private string BuildAirDateUtcCutoffWhereClause(DateTime currentTime)
        {
            if (_database.DatabaseType == DatabaseType.PostgreSQL)
            {
                return string.Format("\"Episodes\".\"AirDateUtc\" + make_interval(mins => \"Series\".\"Runtime\") <= '{0}'",
                                     currentTime.ToString("yyyy-MM-dd HH:mm:ss"));
            }

            return string.Format("datetime(strftime('%s', \"Episodes\".\"AirDateUtc\") + \"Series\".\"Runtime\" * 60,  'unixepoch') <= '{0}'",
                                 currentTime.ToString("yyyy-MM-dd HH:mm:ss"));
        }

        private SqlBuilder EpisodesWhereCutoffUnmetBuilder(List<QualitiesBelowCutoff> qualitiesBelowCutoff, List<LanguagesBelowCutoff> languagesBelowCutoff, int startingSeasonNumber) => Builder()
            .Join<Episode, Series>((e, s) => e.SeriesId == s.Id)
            .LeftJoin<Episode, EpisodeFile>((e, ef) => e.EpisodeFileId == ef.Id)
            .Where<Episode>(e => e.EpisodeFileId != 0)
            .Where<Episode>(e => e.SeasonNumber >= startingSeasonNumber)
            .Where(
                string.Format("({0})",
                    BuildQualityCutoffWhereClause(qualitiesBelowCutoff)))
            .GroupBy<Episode>(e => e.Id)
            .GroupBy<Series>(s => s.Id);

        private string BuildQualityCutoffWhereClause(List<QualitiesBelowCutoff> qualitiesBelowCutoff)
        {
            var clauses = new List<string>();

            foreach (var profile in qualitiesBelowCutoff)
            {
                foreach (var belowCutoff in profile.QualityIds)
                {
                    clauses.Add(string.Format("(\"Series\".\"QualityProfileId\" = {0} AND \"EpisodeFiles\".\"Quality\" LIKE '%_quality_: {1},%')", profile.ProfileId, belowCutoff));
                }
            }

            return string.Format("({0})", string.Join(" OR ", clauses));
        }

        private Episode FindOneByAirDate(int seriesId, string date)
        {
            var episodes = Query(s => s.SeriesId == seriesId && s.AirDate == date).ToList();

            if (!episodes.Any())
            {
                return null;
            }

            if (episodes.Count == 1)
            {
                return episodes.First();
            }

            _logger.Debug("Multiple episodes with the same air date were found, will exclude specials");

            var regularEpisodes = episodes.Where(e => e.SeasonNumber > 0).ToList();

            if (regularEpisodes.Count == 1)
            {
                _logger.Debug("Left with one episode after excluding specials");
                return regularEpisodes.First();
            }

            // Conservative approach: reject ambiguous matches without scene title context
            _logger.Warn("Multiple episodes with the same air date found, cannot determine correct episode without scene title context. Date: {0}, Episodes: {1}. Returning null to prevent incorrect match.", date, regularEpisodes.Count);
            return null;
        }
    }
}
