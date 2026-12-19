using System.Collections.Generic;
using System.Threading.Tasks;
using FluentAssertions;
using Moq;
using NUnit.Framework;
using NzbDrone.Core.Indexers;
using NzbDrone.Core.Parser.Model;
using NzbDrone.Core.Test.Framework;
using NzbDrone.Core.ThingiProvider.Events;

namespace NzbDrone.Core.Test.IndexerTests
{
    [TestFixture]
    public class FetchAndParseRssServiceFixture : CoreTest<FetchAndParseRssService>
    {
        private Mock<IIndexer> _indexer;

        [SetUp]
        public void SetUp()
        {
            _indexer = new Mock<IIndexer>();

            GivenReleases(new ReleaseInfo { Title = "Release" });

            Mocker.GetMock<IIndexerFactory>()
                  .Setup(s => s.RssEnabled(It.IsAny<bool>()))
                  .Returns(new List<IIndexer> { _indexer.Object });
        }

        private void GivenReleases(params ReleaseInfo[] releases)
        {
            _indexer.Setup(s => s.FetchRecent()).ReturnsAsync(releases);
        }

        private void VerifyFetched(int times)
        {
            _indexer.Verify(v => v.FetchRecent(), Times.Exactly(times));
        }

        [Test]
        public async Task should_reuse_releases_of_last_fetch()
        {
            await Subject.Fetch();

            var releases = await Subject.FetchCached();

            releases.Should().HaveCount(1);
            VerifyFetched(1);
        }

        [Test]
        public async Task should_always_fetch_for_sync()
        {
            await Subject.Fetch();
            await Subject.Fetch();

            VerifyFetched(2);
        }

        [Test]
        public async Task should_fetch_if_nothing_was_fetched_before()
        {
            (await Subject.FetchCached()).Should().HaveCount(1);

            VerifyFetched(1);
        }

        [Test]
        public async Task should_not_reuse_empty_result()
        {
            GivenReleases();

            await Subject.Fetch();
            await Subject.FetchCached();

            VerifyFetched(2);
        }

        [Test]
        public async Task should_not_reuse_releases_after_indexer_changed()
        {
            await Subject.Fetch();

            Subject.Handle(new ProviderUpdatedEvent<IIndexer>(new IndexerDefinition()));

            await Subject.FetchCached();

            VerifyFetched(2);
        }
    }
}
