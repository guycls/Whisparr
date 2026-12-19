using System;
using FluentAssertions;
using Moq;
using NUnit.Framework;
using NzbDrone.Common.Cache;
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
    }
}
