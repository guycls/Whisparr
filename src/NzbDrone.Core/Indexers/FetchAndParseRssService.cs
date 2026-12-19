using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using NLog;
using NzbDrone.Core.Messaging.Events;
using NzbDrone.Core.Parser.Model;
using NzbDrone.Core.ThingiProvider.Events;

namespace NzbDrone.Core.Indexers
{
    public interface IFetchAndParseRss
    {
        Task<List<ReleaseInfo>> Fetch();
        Task<List<ReleaseInfo>> FetchCached();
    }

    public class FetchAndParseRssService : IFetchAndParseRss,
                                           IHandle<ProviderAddedEvent<IIndexer>>,
                                           IHandle<ProviderUpdatedEvent<IIndexer>>,
                                           IHandle<ProviderDeletedEvent<IIndexer>>
    {
        // Matches the shortest RSS sync interval that can be configured
        private static readonly TimeSpan CacheLifetime = TimeSpan.FromMinutes(10);

        private readonly IIndexerFactory _indexerFactory;
        private readonly Logger _logger;

        private volatile RssSnapshot _lastFetch;

        public FetchAndParseRssService(IIndexerFactory indexerFactory, Logger logger)
        {
            _indexerFactory = indexerFactory;
            _logger = logger;
        }

        public async Task<List<ReleaseInfo>> Fetch()
        {
            var indexers = _indexerFactory.RssEnabled();

            if (!indexers.Any())
            {
                _logger.Warn("No available indexers. check your configuration.");

                return new List<ReleaseInfo>();
            }

            _logger.Debug("Available indexers {0}", indexers.Count);

            var tasks = indexers.Select(FetchIndexer);

            var batch = await Task.WhenAll(tasks);

            var result = batch.SelectMany(x => x).ToList();

            _logger.Debug("Found {0} reports", result.Count);

            // An empty result can mean that every indexer failed, so try again next time
            _lastFetch = result.Any() ? new RssSnapshot(result, DateTime.UtcNow) : null;

            return result;
        }

        public Task<List<ReleaseInfo>> FetchCached()
        {
            var lastFetch = _lastFetch;

            if (lastFetch != null && DateTime.UtcNow - lastFetch.FetchedAt < CacheLifetime)
            {
                _logger.Debug("Using {0} reports fetched at {1:u}", lastFetch.Releases.Count, lastFetch.FetchedAt);

                return Task.FromResult(lastFetch.Releases.ToList());
            }

            return Fetch();
        }

        public void Handle(ProviderAddedEvent<IIndexer> message)
        {
            _lastFetch = null;
        }

        public void Handle(ProviderUpdatedEvent<IIndexer> message)
        {
            _lastFetch = null;
        }

        public void Handle(ProviderDeletedEvent<IIndexer> message)
        {
            _lastFetch = null;
        }

        private async Task<IList<ReleaseInfo>> FetchIndexer(IIndexer indexer)
        {
            try
            {
                return await indexer.FetchRecent();
            }
            catch (Exception ex)
            {
                _logger.Error(ex, "Error during RSS Sync");
            }

            return Array.Empty<ReleaseInfo>();
        }

        private class RssSnapshot
        {
            public RssSnapshot(List<ReleaseInfo> releases, DateTime fetchedAt)
            {
                Releases = releases;
                FetchedAt = fetchedAt;
            }

            public List<ReleaseInfo> Releases { get; }
            public DateTime FetchedAt { get; }
        }
    }
}
