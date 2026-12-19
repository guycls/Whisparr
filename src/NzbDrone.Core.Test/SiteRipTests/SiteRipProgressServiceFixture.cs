using System.Collections.Generic;
using FizzWare.NBuilder;
using FluentAssertions;
using Moq;
using NUnit.Framework;
using NzbDrone.Core.Download;
using NzbDrone.Core.Download.Clients.QBittorrent;
using NzbDrone.Core.History;
using NzbDrone.Core.Parser.Model;
using NzbDrone.Core.SiteRip;
using NzbDrone.Core.Test.Framework;
using NzbDrone.Core.Tv;

namespace NzbDrone.Core.Test.SiteRipTests
{
    [TestFixture]
    public class SiteRipProgressServiceFixture : CoreTest<SiteRipProgressService>
    {
        [Test]
        public void should_append_siterip_suffix_to_queue_title()
        {
            var episode = Builder<Episode>.CreateNew()
                .With(e => e.Id = 10)
                .With(e => e.Title = "Scene Title")
                .Build();

            Mocker.GetMock<IHistoryService>()
                  .Setup(s => s.FindByDownloadId(It.IsAny<string>()))
                  .Returns(new List<EpisodeHistory>
                  {
                      new EpisodeHistory
                      {
                          EpisodeId = 10,
                          EventType = EpisodeHistoryEventType.Grabbed,
                          Data = new Dictionary<string, string> { { HistoryDataKeys.IsSiteRip, "true" } }
                      }
                  });

            var title = Subject.GetQueueDetails("download-id", null).FormatTitle(episode, "torrent-name");

            title.Should().Be("Scene Title [SiteRIP]");
        }

        [Test]
        public void should_use_default_title_for_non_siterip()
        {
            var episode = Builder<Episode>.CreateNew()
                .With(e => e.Id = 10)
                .With(e => e.Title = "Scene Title")
                .Build();

            Mocker.GetMock<IHistoryService>()
                  .Setup(s => s.FindByDownloadId(It.IsAny<string>()))
                  .Returns(new List<EpisodeHistory>());

            Mocker.GetMock<ISiteRipDownloadRepository>()
                  .Setup(s => s.FindByDownloadId(It.IsAny<string>()))
                  .Returns((SiteRipDownload)null);

            var title = Subject.GetQueueDetails("download-id", null).FormatTitle(episode, "torrent-name");

            title.Should().Be("torrent-name");
        }

        [Test]
        public void should_append_siterip_suffix_when_release_source_is_siterip()
        {
            var episode = Builder<Episode>.CreateNew()
                .With(e => e.Id = 10)
                .With(e => e.Title = "Scene Title")
                .Build();

            Mocker.GetMock<IHistoryService>()
                  .Setup(s => s.FindByDownloadId(It.IsAny<string>()))
                  .Returns(new List<EpisodeHistory>
                  {
                      new EpisodeHistory
                      {
                          EpisodeId = 10,
                          EventType = EpisodeHistoryEventType.Grabbed,
                          Data = new Dictionary<string, string> { { HistoryDataKeys.ReleaseSource, nameof(ReleaseSourceType.SiteRip) } }
                      }
                  });

            var title = Subject.GetQueueDetails("download-id", null).FormatTitle(episode, "torrent-name");

            title.Should().Be("Scene Title [SiteRIP]");
        }

        [Test]
        public void should_append_siterip_suffix_when_download_id_case_differs()
        {
            var episode = Builder<Episode>.CreateNew()
                .With(e => e.Id = 10)
                .With(e => e.Title = "Scene Title")
                .Build();

            Mocker.GetMock<IHistoryService>()
                  .Setup(s => s.FindByDownloadId("ABCDEF"))
                  .Returns(new List<EpisodeHistory>());

            Mocker.GetMock<IHistoryService>()
                  .Setup(s => s.FindByDownloadId("abcdef"))
                  .Returns(new List<EpisodeHistory>
                  {
                      new EpisodeHistory
                      {
                          EpisodeId = 10,
                          EventType = EpisodeHistoryEventType.Grabbed,
                          Data = new Dictionary<string, string> { { HistoryDataKeys.IsSiteRip, "true" } }
                      }
                  });

            var title = Subject.GetQueueDetails("ABCDEF", null).FormatTitle(episode, "torrent-name");

            title.Should().Be("Scene Title [SiteRIP]");
        }

        [Test]
        public void should_append_siterip_suffix_without_loading_history_when_site_rip_download_record_exists()
        {
            var episode = Builder<Episode>.CreateNew()
                .With(e => e.Id = 10)
                .With(e => e.Title = "Scene Title")
                .Build();

            Mocker.GetMock<ISiteRipDownloadFileRepository>()
                  .Setup(s => s.GetByDownloadId(It.IsAny<int>()))
                  .Returns(new List<SiteRipDownloadFile>());

            var title = Subject.GetQueueDetails("ABCDEF", new SiteRipDownload { DownloadId = "abcdef" }).FormatTitle(episode, "torrent-name");

            title.Should().Be("Scene Title [SiteRIP]");

            Mocker.GetMock<IHistoryService>()
                  .Verify(v => v.FindByDownloadId(It.IsAny<string>()), Times.Never());
        }

        [Test]
        public void should_load_torrent_files_once_and_sum_progress_per_episode()
        {
            const string downloadId = "ABCDEF";

            var proxy = Mocker.GetMock<IQBittorrentProxy>();

            proxy.Setup(p => p.GetTorrentFiles("abcdef", It.IsAny<QBittorrentSettings>()))
                 .Returns(new List<QBittorrentTorrentFile>
                 {
                     new QBittorrentTorrentFile { Index = 0, Size = 1000, Progress = 0.5 },
                     new QBittorrentTorrentFile { Index = 1, Size = 500, Progress = 1.0 },
                     new QBittorrentTorrentFile { Index = 2, Size = 2000, Progress = 0.0 }
                 });

            Mocker.GetMock<IQBittorrentProxySelector>()
                  .Setup(s => s.GetProxy(It.IsAny<QBittorrentSettings>(), It.IsAny<bool>()))
                  .Returns(proxy.Object);

            var qbit = Mocker.Resolve<QBittorrent>();
            qbit.Definition = new DownloadClientDefinition { Id = 1, Settings = new QBittorrentSettings() };

            Mocker.GetMock<IDownloadClientFactory>()
                  .Setup(s => s.GetAvailableProviders())
                  .Returns(new List<IDownloadClient> { qbit });

            Mocker.GetMock<ISiteRipDownloadFileRepository>()
                  .Setup(s => s.GetByDownloadId(5))
                  .Returns(new List<SiteRipDownloadFile>
                  {
                      new SiteRipDownloadFile { EpisodeId = 10, FileIndex = 0 },
                      new SiteRipDownloadFile { EpisodeId = 10, FileIndex = 1 },
                      new SiteRipDownloadFile { EpisodeId = 11, FileIndex = 2 },
                      new SiteRipDownloadFile { EpisodeId = 12, FileIndex = 99 }
                  });

            var details = Subject.GetQueueDetails(downloadId, new SiteRipDownload { Id = 5, DownloadId = downloadId, DownloadClientId = 1 });

            details.TryGetProgress(new Episode { Id = 10 }, out var first).Should().BeTrue();
            first.TotalSize.Should().Be(1500);
            first.RemainingSize.Should().Be(500);

            details.TryGetProgress(new Episode { Id = 11 }, out var second).Should().BeTrue();
            second.RemainingSize.Should().Be(2000);

            details.TryGetProgress(new Episode { Id = 12 }, out _).Should().BeFalse();
            details.TryGetProgress(null, out _).Should().BeFalse();

            proxy.Verify(v => v.GetTorrentFiles(It.IsAny<string>(), It.IsAny<QBittorrentSettings>()), Times.Once());
        }
    }
}
