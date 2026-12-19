using NzbDrone.Core.ProgressTracking;

namespace NzbDrone.Core.IndexerSearch
{
    public class SearchProgress : TrackedProgress
    {
        public int IndexerCount { get; set; }
        public int CompletedIndexers { get; set; }
        public int ReleaseCount { get; set; }
    }
}
