namespace NzbDrone.Core.ProgressTracking
{
    public abstract class TrackedProgress
    {
        public string Phase { get; set; }
        public string Message { get; set; }
        public bool IsComplete { get; set; }
        public string Error { get; set; }
    }
}
