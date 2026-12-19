using FluentAssertions;
using NUnit.Framework;
using NzbDrone.Core.IndexerSearch;

namespace NzbDrone.Core.Test.IndexerSearchTests
{
    [TestFixture]
    public class EpisodeSearchQueryBuilderFixture
    {
        [Test]
        public void should_trim_user_query()
        {
            EpisodeSearchQueryBuilder.NormalizeForIndexer("  test query  ")
                .Should().Be("test query");
        }

        [TestCase("My Scene 1080p.mp4", "My Scene")]
        [TestCase("My Scene - 720p", "My Scene")]
        [TestCase("My Scene 1080p:", "My Scene")]
        [TestCase("My Scene 1080p - mp4:", "My Scene")]
        [TestCase("Amateur Boxxx Bitch Real Estate Agent Controlled 4k Mp4", "Amateur Boxxx Bitch Real Estate Agent Controlled")]
        [TestCase("My Scene FHD 1080p.mp4", "My Scene")]
        [TestCase("My Scene HD", "My Scene")]
        [TestCase("My Scene.ts", "My Scene")]
        [TestCase("My.Scene.1080p.mkv", "My.Scene")]
        [TestCase("Normal Scene Title", "Normal Scene Title")]
        [TestCase("Big Hearts", "Big Hearts")]
        [TestCase("On The Farm", "On The Farm")]
        [TestCase("The Party", "The Party")]
        [TestCase("Kinky TS", "Kinky TS")]
        [TestCase("A Day With Viv", "A Day With Viv")]
        [TestCase("4K", "4K")]
        public void should_clean_trailing_file_format_and_quality_from_scene_title(string title, string expected)
        {
            EpisodeSearchQueryBuilder.CleanSceneTitleForSearch(title)
                .Should().Be(expected);
        }
    }
}
