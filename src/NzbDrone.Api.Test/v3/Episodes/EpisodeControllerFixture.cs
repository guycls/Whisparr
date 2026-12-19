using System.Collections.Generic;
using FluentAssertions;
using Moq;
using NUnit.Framework;
using NzbDrone.Core.CustomFormats;
using NzbDrone.Core.Datastore;
using NzbDrone.Core.DecisionEngine.Specifications;
using NzbDrone.Core.MediaCover;
using NzbDrone.Core.Tv;
using NzbDrone.SignalR;
using Whisparr.Api.V3.Episodes;

namespace NzbDrone.Api.Test.v3.Episodes
{
    [TestFixture]
    public class EpisodeControllerFixture
    {
        private Mock<ISeriesService> _seriesService;
        private Mock<IEpisodeService> _episodeService;
        private EpisodeController _controller;

        [SetUp]
        public void Setup()
        {
            _seriesService = new Mock<ISeriesService>();
            _episodeService = new Mock<IEpisodeService>();

            _controller = new EpisodeController(_seriesService.Object,
                _episodeService.Object,
                Mock.Of<IUpgradableSpecification>(),
                Mock.Of<ICustomFormatCalculationService>(),
                Mock.Of<IMediaCoverProxy>(),
                Mock.Of<IBroadcastSignalRMessage>());
        }

        private void GivenPage(params Episode[] episodes)
        {
            _episodeService.Setup(s => s.GetEpisodesPaged(It.IsAny<PagingSpec<Episode>>(), 1, It.IsAny<EpisodePagedFilter>()))
                .Returns<PagingSpec<Episode>, int, EpisodePagedFilter>((spec, _, _) =>
                {
                    spec.Records = new List<Episode>(episodes);
                    spec.TotalRecords = episodes.Length;

                    return spec;
                });
        }

        [Test]
        public void should_look_up_site_once_per_page()
        {
            _seriesService.Setup(s => s.GetSeries(1)).Returns(new Series { Id = 1 });

            GivenPage(new Episode { Id = 1, SeriesId = 1 },
                new Episode { Id = 2, SeriesId = 1 },
                new Episode { Id = 3, SeriesId = 1 });

            var page = _controller.GetEpisodesPaged(new EpisodePagedRequestResource { SeriesId = 1 });

            page.Records.Should().HaveCount(3);
            _seriesService.Verify(s => s.GetSeries(1), Times.Once());
        }

        [Test]
        public void should_not_look_up_site_for_empty_page()
        {
            GivenPage();

            _controller.GetEpisodesPaged(new EpisodePagedRequestResource { SeriesId = 1 }).Records.Should().BeEmpty();

            _seriesService.Verify(s => s.GetSeries(It.IsAny<int>()), Times.Never());
        }
    }
}
