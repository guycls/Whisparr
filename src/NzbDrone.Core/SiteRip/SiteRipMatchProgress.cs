using System.Collections.Generic;
using NzbDrone.Core.ProgressTracking;

namespace NzbDrone.Core.SiteRip
{
    public class SiteRipMatchProgress : TrackedProgress
    {
        public int TotalFiles { get; set; }
        public int CompletedFiles { get; set; }
        public List<TorrentFileMetadata> TorrentFiles { get; set; }
        public List<SiteRipMatchResult> Matches { get; set; }
    }
}
