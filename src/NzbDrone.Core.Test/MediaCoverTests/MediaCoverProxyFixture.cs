using System;
using System.Linq;
using System.Net;
using System.Threading.Tasks;
using FluentAssertions;
using Moq;
using NUnit.Framework;
using NzbDrone.Common.Cache;
using NzbDrone.Common.Http;
using NzbDrone.Core.MediaCover;
using NzbDrone.Core.Test.Framework;

namespace NzbDrone.Core.Test.MediaCoverTests
{
    [TestFixture]
    public class MediaCoverProxyFixture : CoreTest<MediaCoverProxy>
    {
        [Test]
        public void should_return_registered_url_for_hash()
        {
            var url = "https://example.com/images/scene.jpg";

            var proxyUrl = Subject.RegisterUrl(url);

            proxyUrl.Should().EndWith("/scene.jpg");

            var hash = proxyUrl.Split('/')[2];

            Subject.GetUrl(hash).Should().Be(url);
        }

        [Test]
        public void should_not_scan_for_expired_urls_on_every_registration()
        {
            var cache = new Mock<ICached<string>>();

            var cacheManager = new Mock<ICacheManager>();
            cacheManager.Setup(c => c.GetCache<string>(It.IsAny<Type>())).Returns(cache.Object);
            Mocker.SetConstant(cacheManager.Object);

            for (var i = 0; i < 10; i++)
            {
                Subject.RegisterUrl($"https://example.com/images/{i}.jpg");
            }

            cache.Verify(c => c.Set(It.IsAny<string>(), It.IsAny<string>(), It.IsAny<TimeSpan?>()), Times.Exactly(10));
            cache.Verify(c => c.ClearExpired(), Times.Once());
        }

        [TestCase(HttpStatusCode.NotFound)]
        [TestCase(HttpStatusCode.Gone)]
        public async Task should_return_null_when_image_no_longer_exists(HttpStatusCode statusCode)
        {
            var hash = RegisterAndGetHash("https://example.com/images/missing.jpg");

            Mocker.GetMock<IHttpClient>()
                .Setup(c => c.GetAsync(It.IsAny<HttpRequest>()))
                .Returns<HttpRequest, System.Threading.CancellationToken>((request, _) =>
                    Task.FromResult(new HttpResponse(request, new HttpHeader(), Array.Empty<byte>(), statusCode)));

            var image = await Subject.GetImage(hash);

            image.Should().BeNull();
            Mocker.GetMock<IHttpClient>().Verify(c => c.GetAsync(It.Is<HttpRequest>(r =>
                r.SuppressHttpErrorStatusCodes.Contains(HttpStatusCode.NotFound) &&
                r.SuppressHttpErrorStatusCodes.Contains(HttpStatusCode.Gone))));
        }

        [Test]
        public async Task should_return_image_data()
        {
            var hash = RegisterAndGetHash("https://example.com/images/scene.jpg");
            var data = new byte[] { 1, 2, 3 };

            Mocker.GetMock<IHttpClient>()
                .Setup(c => c.GetAsync(It.IsAny<HttpRequest>()))
                .Returns<HttpRequest, System.Threading.CancellationToken>((request, _) =>
                    Task.FromResult(new HttpResponse(request, new HttpHeader(), data)));

            var image = await Subject.GetImage(hash);

            image.Should().Equal(data);
        }

        private string RegisterAndGetHash(string url)
        {
            return Subject.RegisterUrl(url).Split('/')[2];
        }
    }
}
