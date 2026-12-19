using System;
using NzbDrone.Common.Cache;
using NzbDrone.Common.Extensions;

namespace NzbDrone.Core.ProgressTracking
{
    /// <summary>
    /// Keeps the progress of a running operation for a short time, so a client can poll it by id.
    /// Nothing is tracked without an id.
    /// </summary>
    public abstract class ProgressTrackerBase<TProgress>
        where TProgress : TrackedProgress, new()
    {
        private static readonly TimeSpan CacheTtl = TimeSpan.FromMinutes(2);

        private readonly ICached<TProgress> _cache;

        protected ProgressTrackerBase(ICacheManager cacheManager)
        {
            _cache = cacheManager.GetCache<TProgress>(GetType());
        }

        public TProgress Get(string id)
        {
            return id.IsNullOrWhiteSpace() ? null : _cache.Find(id);
        }

        public void Fail(string id, string error)
        {
            Report(id, () => new TProgress
            {
                Phase = "failed",
                IsComplete = true,
                Error = error,
                Message = error
            });
        }

        protected void Report(string id, Func<TProgress> createProgress)
        {
            if (id.IsNullOrWhiteSpace())
            {
                return;
            }

            _cache.Set(id, createProgress(), CacheTtl);
        }

        protected void ReportComplete(string id, Action<TProgress> update = null)
        {
            Report(id, () =>
            {
                var progress = Get(id) ?? new TProgress();

                progress.Phase = "completed";
                progress.IsComplete = true;
                update?.Invoke(progress);

                return progress;
            });
        }
    }
}
