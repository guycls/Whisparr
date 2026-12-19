using NzbDrone.Common.Cache;
using NzbDrone.Common.Extensions;
using NzbDrone.Core.IndexerSearch.Definitions;
using NzbDrone.Core.Localization;
using NzbDrone.Core.ProgressTracking;

namespace NzbDrone.Core.IndexerSearch
{
    public interface ISearchProgressService
    {
        void Start(string searchId);
        void ReportPreparing(string searchId, SearchCriteriaBase criteria, int indexerCount);
        void ReportQuerying(string searchId, string indexerName, int completedIndexers, int totalIndexers);
        void ReportQueryingMany(string searchId, int inFlightCount, int completedIndexers, int totalIndexers);
        void ReportAggregating(string searchId, int releaseCount);
        void ReportRanking(string searchId);
        void Complete(string searchId);
        void Fail(string searchId, string error);
        SearchProgress Get(string searchId);
    }

    public class SearchProgressService : ProgressTrackerBase<SearchProgress>, ISearchProgressService
    {
        private readonly ILocalizationService _localizationService;

        public SearchProgressService(ICacheManager cacheManager, ILocalizationService localizationService)
            : base(cacheManager)
        {
            _localizationService = localizationService;
        }

        public void Start(string searchId)
        {
            Report(searchId, () => new SearchProgress
            {
                Phase = "starting",
                Message = _localizationService.GetLocalizedString("InteractiveSearchStatusStarting")
            });
        }

        public void ReportPreparing(string searchId, SearchCriteriaBase criteria, int indexerCount)
        {
            Report(searchId, () => new SearchProgress
            {
                Phase = "preparing",
                Message = GetPreparingMessage(criteria, indexerCount),
                IndexerCount = indexerCount
            });
        }

        public void ReportQuerying(string searchId, string indexerName, int completedIndexers, int totalIndexers)
        {
            Report(searchId, () => new SearchProgress
            {
                Phase = "querying",
                Message = string.Format(_localizationService.GetLocalizedString("InteractiveSearchStatusQueryingIndexer"), indexerName, completedIndexers, totalIndexers),
                IndexerCount = totalIndexers,
                CompletedIndexers = completedIndexers
            });
        }

        public void ReportQueryingMany(string searchId, int inFlightCount, int completedIndexers, int totalIndexers)
        {
            Report(searchId, () => new SearchProgress
            {
                Phase = "querying",
                Message = string.Format(_localizationService.GetLocalizedString("InteractiveSearchStatusQueryingIndexers"), inFlightCount, completedIndexers, totalIndexers),
                IndexerCount = totalIndexers,
                CompletedIndexers = completedIndexers
            });
        }

        public void ReportAggregating(string searchId, int releaseCount)
        {
            Report(searchId, () => new SearchProgress
            {
                Phase = "aggregating",
                Message = string.Format(_localizationService.GetLocalizedString("InteractiveSearchStatusEvaluatingReleases"), releaseCount),
                ReleaseCount = releaseCount
            });
        }

        public void ReportRanking(string searchId)
        {
            Report(searchId, () => new SearchProgress
            {
                Phase = "ranking",
                Message = _localizationService.GetLocalizedString("InteractiveSearchStatusRankingResults")
            });
        }

        public void Complete(string searchId)
        {
            ReportComplete(searchId);
        }

        private string GetPreparingMessage(SearchCriteriaBase criteria, int indexerCount)
        {
            if (criteria is SingleEpisodeSearchCriteria episodeCriteria)
            {
                var target = episodeCriteria.EpisodeTitle.IsNotNullOrWhiteSpace()
                    ? episodeCriteria.EpisodeTitle
                    : criteria.Series?.Title;

                var template = _localizationService.GetLocalizedString("InteractiveSearchStatusSearchingEpisode");
                return string.Format(template, indexerCount, target);
            }

            if (criteria is SeasonSearchCriteria seasonCriteria)
            {
                var template = _localizationService.GetLocalizedString("InteractiveSearchStatusSearchingSeason");
                return string.Format(template, indexerCount, seasonCriteria.Year);
            }

            if (criteria is SiteRipSearchCriteria)
            {
                var template = _localizationService.GetLocalizedString("SiteRipSearchStatusSearching");
                return string.Format(template, indexerCount, criteria.Series?.Title);
            }

            var fallbackTemplate = _localizationService.GetLocalizedString("InteractiveSearchStatusSearchingEpisode");
            return string.Format(fallbackTemplate, indexerCount, criteria.Series?.Title);
        }
    }
}
