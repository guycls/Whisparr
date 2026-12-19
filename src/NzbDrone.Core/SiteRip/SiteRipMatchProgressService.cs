using System.Collections.Generic;
using NzbDrone.Common.Cache;
using NzbDrone.Core.Localization;
using NzbDrone.Core.ProgressTracking;

namespace NzbDrone.Core.SiteRip
{
    public interface ISiteRipMatchProgressService
    {
        void Start(string matchId);
        void ReportFetchingMetadata(string matchId);
        void ReportParsingFiles(string matchId, int fileCount);
        void ReportMatching(string matchId, int completedFiles, int totalFiles);
        void Complete(string matchId, List<TorrentFileMetadata> torrentFiles, List<SiteRipMatchResult> matches);
        void Fail(string matchId, string error);
        SiteRipMatchProgress Get(string matchId);
    }

    public class SiteRipMatchProgressService : ProgressTrackerBase<SiteRipMatchProgress>, ISiteRipMatchProgressService
    {
        private readonly ILocalizationService _localizationService;

        public SiteRipMatchProgressService(ICacheManager cacheManager, ILocalizationService localizationService)
            : base(cacheManager)
        {
            _localizationService = localizationService;
        }

        public void Start(string matchId)
        {
            Report(matchId, () => new SiteRipMatchProgress
            {
                Phase = "starting",
                Message = _localizationService.GetLocalizedString("SiteRipMatchingScenes")
            });
        }

        public void ReportFetchingMetadata(string matchId)
        {
            Report(matchId, () => new SiteRipMatchProgress
            {
                Phase = "fetching_metadata",
                Message = _localizationService.GetLocalizedString("SiteRipDownloadingTorrentMetadata")
            });
        }

        public void ReportParsingFiles(string matchId, int fileCount)
        {
            Report(matchId, () => new SiteRipMatchProgress
            {
                Phase = "parsing_files",
                Message = string.Format(_localizationService.GetLocalizedString("SiteRipParsingFilesCount"), fileCount),
                TotalFiles = fileCount
            });
        }

        public void ReportMatching(string matchId, int completedFiles, int totalFiles)
        {
            Report(matchId, () => new SiteRipMatchProgress
            {
                Phase = "matching",
                Message = string.Format(_localizationService.GetLocalizedString("SiteRipMatchingProgress"), completedFiles, totalFiles),
                TotalFiles = totalFiles,
                CompletedFiles = completedFiles
            });
        }

        public void Complete(string matchId, List<TorrentFileMetadata> torrentFiles, List<SiteRipMatchResult> matches)
        {
            ReportComplete(matchId, progress =>
            {
                progress.Message = _localizationService.GetLocalizedString("SiteRipMatchingComplete");
                progress.TotalFiles = torrentFiles?.Count ?? progress.TotalFiles;
                progress.CompletedFiles = progress.TotalFiles;
                progress.TorrentFiles = torrentFiles;
                progress.Matches = matches;
            });
        }
    }
}
