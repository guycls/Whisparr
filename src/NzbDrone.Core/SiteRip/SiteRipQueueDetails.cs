using System.Collections.Generic;
using System.Linq;
using NzbDrone.Core.Tv;

namespace NzbDrone.Core.SiteRip
{
    /// <summary>
    /// SiteRIP data of a single download, loaded once so its episodes can be mapped to queue items without further queries.
    /// </summary>
    public class SiteRipQueueDetails
    {
        private readonly bool _isSiteRip;
        private readonly HashSet<int> _siteRipGrabbedEpisodeIds;
        private readonly Dictionary<int, SiteRipEpisodeProgress> _progressByEpisodeId;

        public SiteRipQueueDetails(bool isSiteRip, IEnumerable<int> siteRipGrabbedEpisodeIds, Dictionary<int, SiteRipEpisodeProgress> progressByEpisodeId)
        {
            _isSiteRip = isSiteRip;
            _siteRipGrabbedEpisodeIds = siteRipGrabbedEpisodeIds.ToHashSet();
            _progressByEpisodeId = progressByEpisodeId;
        }

        public string FormatTitle(Episode episode, string defaultTitle)
        {
            if (episode != null && (_isSiteRip || _siteRipGrabbedEpisodeIds.Contains(episode.Id)))
            {
                return $"{episode.Title} [SiteRIP]";
            }

            return defaultTitle;
        }

        public bool TryGetProgress(Episode episode, out SiteRipEpisodeProgress progress)
        {
            progress = null;

            return episode != null && _progressByEpisodeId.TryGetValue(episode.Id, out progress);
        }
    }

    public class SiteRipEpisodeProgress
    {
        public long TotalSize { get; set; }
        public long RemainingSize { get; set; }
    }
}
