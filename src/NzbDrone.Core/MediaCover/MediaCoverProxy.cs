using System;
using System.Collections.Generic;
using System.IO;
using System.Net;
using System.Threading.Tasks;
using NLog;
using NzbDrone.Common.Cache;
using NzbDrone.Common.Extensions;
using NzbDrone.Common.Http;
using NzbDrone.Core.Configuration;

namespace NzbDrone.Core.MediaCover
{
    public interface IMediaCoverProxy
    {
        string RegisterUrl(string url);

        string GetUrl(string hash);

        // Returns null when the image host says the image no longer exists.
        Task<byte[]> GetImage(string hash);
    }

    public class MediaCoverProxy : IMediaCoverProxy
    {
        private static readonly TimeSpan CleanupInterval = TimeSpan.FromHours(1);

        private readonly IHttpClient _httpClient;
        private readonly IConfigFileProvider _configFileProvider;
        private readonly ICached<string> _cache;
        private readonly Logger _logger;

        private DateTime _nextCleanup = DateTime.MinValue;

        public MediaCoverProxy(IHttpClient httpClient, IConfigFileProvider configFileProvider, ICacheManager cacheManager, Logger logger)
        {
            _httpClient = httpClient;
            _configFileProvider = configFileProvider;
            _cache = cacheManager.GetCache<string>(GetType());
            _logger = logger;
        }

        public string RegisterUrl(string url)
        {
            if (url.IsNullOrWhiteSpace())
            {
                return null;
            }

            var hash = url.SHA256Hash();

            _cache.Set(hash, url, TimeSpan.FromHours(24));

            // Cleaning up scans the whole cache, which is too slow to do for every image of a large site
            if (DateTime.UtcNow >= _nextCleanup)
            {
                _nextCleanup = DateTime.UtcNow + CleanupInterval;
                _cache.ClearExpired();
            }

            var fileName = Path.GetFileName(url);
            return _configFileProvider.UrlBase + @"/MediaCoverProxy/" + hash + "/" + fileName;
        }

        public string GetUrl(string hash)
        {
            var result = _cache.Find(hash);

            if (result == null)
            {
                throw new KeyNotFoundException("Url no longer in cache");
            }

            return result;
        }

        public async Task<byte[]> GetImage(string hash)
        {
            var url = GetUrl(hash);

            var request = new HttpRequest(url)
            {
                SuppressHttpErrorStatusCodes = new[] { HttpStatusCode.NotFound, HttpStatusCode.Gone }
            };

            var response = await _httpClient.GetAsync(request);

            if (response.StatusCode is HttpStatusCode.NotFound or HttpStatusCode.Gone)
            {
                _logger.Debug("Image no longer exists at {0}", url);
                return null;
            }

            return response.ResponseData;
        }
    }
}
