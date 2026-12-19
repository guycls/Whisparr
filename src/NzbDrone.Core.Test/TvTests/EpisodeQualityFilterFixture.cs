using System.Linq;
using FluentAssertions;
using NUnit.Framework;
using NzbDrone.Core.Qualities;
using NzbDrone.Core.Tv;
using NzbDrone.Test.Common;

namespace NzbDrone.Core.Test.TvTests
{
    [TestFixture]
    public class EpisodeQualityFilterFixture : TestBase
    {
        [Test]
        public void should_treat_full_range_as_no_filter()
        {
            EpisodeQualityFilter.IsFullRange(0, 6).Should().BeTrue();
            EpisodeQualityFilter.BuildWhereClause(0, 6).Should().BeNull();
        }

        [Test]
        public void should_build_unknown_tier_clause()
        {
            var clause = EpisodeQualityFilter.BuildWhereClause(0, 0);

            clause.Should().Contain("\"Episodes\".\"EpisodeFileId\" = 0");
        }

        [Test]
        public void should_include_files_of_unknown_quality_in_unknown_tier()
        {
            var clause = EpisodeQualityFilter.BuildWhereClause(0, 0);

            clause.Should().Contain(QualityPattern(Quality.Unknown));
        }

        [Test]
        public void should_only_match_vr_in_vr_tier()
        {
            EpisodeQualityFilter.BuildWhereClause(6, 6).Should().Contain(QualityPattern(Quality.VR));
            EpisodeQualityFilter.BuildWhereClause(4, 4).Should().NotContain(QualityPattern(Quality.VR));
        }

        [Test]
        public void should_match_nothing_when_range_is_empty()
        {
            EpisodeQualityFilter.BuildWhereClause(4, 2).Should().Be("1 = 0");
        }

        [Test]
        public void should_build_720p_tier_clause()
        {
            var clause = EpisodeQualityFilter.BuildWhereClause(3, 3);

            clause.Should().Contain(QualityPattern(Quality.HDTV720p));
            clause.Should().Contain(QualityPattern(Quality.WEBDL720p));
            clause.Should().NotContain(QualityPattern(Quality.WEBDL1080p));
            clause.Should().NotContain("EpisodeFileId");
        }

        [Test]
        public void should_place_every_quality_in_exactly_one_tier()
        {
            foreach (var quality in Quality.All)
            {
                Enumerable.Range(0, 7)
                    .Count(tier => EpisodeQualityFilter.BuildWhereClause(tier, tier).Contains(QualityPattern(quality)))
                    .Should().Be(1, quality.Name);
            }
        }

        private static string QualityPattern(Quality quality)
        {
            return $"'%_quality_: {quality.Id},%'";
        }
    }
}
