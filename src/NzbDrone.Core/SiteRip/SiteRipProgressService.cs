using System;
using System.Collections.Generic;
using System.Linq;
using NzbDrone.Common.Extensions;
using NzbDrone.Core.Download;
using NzbDrone.Core.Download.Clients.QBittorrent;
using NzbDrone.Core.History;
using NzbDrone.Core.Parser.Model;

namespace NzbDrone.Core.SiteRip
{
    public interface ISiteRipProgressService
    {
        bool IsSiteRipDownload(string downloadId);
        SiteRipQueueDetails GetQueueDetails(string downloadId, SiteRipDownload siteRipDownload);
    }

    public class SiteRipProgressService : ISiteRipProgressService
    {
        private readonly ISiteRipDownloadRepository _siteRipDownloadRepository;
        private readonly ISiteRipDownloadFileRepository _siteRipDownloadFileRepository;
        private readonly IDownloadClientFactory _downloadClientFactory;
        private readonly IHistoryService _historyService;

        public SiteRipProgressService(ISiteRipDownloadRepository siteRipDownloadRepository,
                                      ISiteRipDownloadFileRepository siteRipDownloadFileRepository,
                                      IDownloadClientFactory downloadClientFactory,
                                      IHistoryService historyService)
        {
            _siteRipDownloadRepository = siteRipDownloadRepository;
            _siteRipDownloadFileRepository = siteRipDownloadFileRepository;
            _downloadClientFactory = downloadClientFactory;
            _historyService = historyService;
        }

        public bool IsSiteRipDownload(string downloadId)
        {
            return _siteRipDownloadRepository.FindByDownloadId(downloadId) != null;
        }

        public SiteRipQueueDetails GetQueueDetails(string downloadId, SiteRipDownload siteRipDownload)
        {
            if (siteRipDownload != null)
            {
                return new SiteRipQueueDetails(true, Enumerable.Empty<int>(), GetProgressByEpisodeId(downloadId, siteRipDownload));
            }

            // The SiteRIP record may be missing, fall back to how the episodes were grabbed
            var siteRipGrabbedEpisodeIds = FindHistoryByDownloadId(downloadId)
                .Where(h => h.EventType == EpisodeHistoryEventType.Grabbed)
                .GroupBy(h => h.EpisodeId)
                .Where(g => IsSiteRipGrab(g.First()))
                .Select(g => g.Key);

            return new SiteRipQueueDetails(false, siteRipGrabbedEpisodeIds, new Dictionary<int, SiteRipEpisodeProgress>());
        }

        private List<EpisodeHistory> FindHistoryByDownloadId(string downloadId)
        {
            if (downloadId.IsNullOrWhiteSpace())
            {
                return new List<EpisodeHistory>();
            }

            var history = _historyService.FindByDownloadId(downloadId);

            if (history.Any())
            {
                return history;
            }

            var alternateId = downloadId.Equals(downloadId.ToUpper(), StringComparison.Ordinal)
                ? downloadId.ToLower()
                : downloadId.ToUpper();

            return _historyService.FindByDownloadId(alternateId);
        }

        private static bool IsSiteRipGrab(EpisodeHistory history)
        {
            return history.Data?.GetIsSiteRip() == true ||
                   history.Data?.GetValueOrDefault(HistoryDataKeys.ReleaseSource) == nameof(ReleaseSourceType.SiteRip);
        }

        private Dictionary<int, SiteRipEpisodeProgress> GetProgressByEpisodeId(string downloadId, SiteRipDownload siteRipDownload)
        {
            var progressByEpisodeId = new Dictionary<int, SiteRipEpisodeProgress>();
            var siteRipFiles = _siteRipDownloadFileRepository.GetByDownloadId(siteRipDownload.Id);

            if (siteRipFiles.Empty())
            {
                return progressByEpisodeId;
            }

            var qbit = _downloadClientFactory.GetAvailableProviders()
                .FirstOrDefault(c => c.Definition.Id == siteRipDownload.DownloadClientId) as QBittorrent;

            if (qbit == null)
            {
                return progressByEpisodeId;
            }

            var torrentFilesByIndex = qbit.GetTorrentFileList(downloadId).ToLookup(f => f.Index);

            foreach (var episodeFiles in siteRipFiles.GroupBy(f => f.EpisodeId))
            {
                var progress = new SiteRipEpisodeProgress();

                foreach (var episodeFile in episodeFiles)
                {
                    var torrentFile = torrentFilesByIndex[episodeFile.FileIndex].FirstOrDefault();

                    if (torrentFile == null)
                    {
                        continue;
                    }

                    progress.TotalSize += torrentFile.Size;
                    progress.RemainingSize += (long)(torrentFile.Size * (1.0 - torrentFile.Progress));
                }

                if (progress.TotalSize > 0)
                {
                    progressByEpisodeId.Add(episodeFiles.Key, progress);
                }
            }

            return progressByEpisodeId;
        }
    }
}
