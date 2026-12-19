using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using FluentAssertions;
using Moq;
using NUnit.Framework;
using NzbDrone.Common.Disk;
using NzbDrone.Core.Download;
using NzbDrone.Core.Download.TrackedDownloads;
using NzbDrone.Core.MediaFiles;
using NzbDrone.Core.Notifications;
using NzbDrone.Core.Parser.Model;
using NzbDrone.Core.Qualities;
using NzbDrone.Core.Test.Framework;
using NzbDrone.Core.Tv;
using NzbDrone.Test.Common;

namespace NzbDrone.Core.Test.NotificationTests
{
    [TestFixture]
    public class NotificationServiceFixture : CoreTest<NotificationService>
    {
        private Series _series;
        private List<ImportCompleteMessage> _messages;
        private Mock<INotification> _notification;

        [SetUp]
        public void Setup()
        {
            _messages = new List<ImportCompleteMessage>();

            _series = new Series
            {
                Id = 5,
                Title = "Studio",
                Path = @"C:\Series\Studio".AsOsAgnostic(),
                Tags = new HashSet<int> { 1 }
            };

            _notification = GivenNotification(1);
            GivenEnabled(_notification);
        }

        private Mock<INotification> GivenNotification(int id, params int[] tags)
        {
            var notification = new Mock<INotification>();

            notification.SetupGet(n => n.Definition)
                        .Returns(new NotificationDefinition { Id = id, Name = $"Notification {id}", Tags = tags.ToHashSet() });

            notification.Setup(n => n.OnImportComplete(It.IsAny<ImportCompleteMessage>()))
                        .Callback<ImportCompleteMessage>(_messages.Add);

            return notification;
        }

        private void GivenEnabled(params Mock<INotification>[] notifications)
        {
            Mocker.GetMock<INotificationFactory>()
                  .Setup(s => s.OnImportCompleteEnabled(It.IsAny<bool>()))
                  .Returns(notifications.Select(n => n.Object).ToList());
        }

        private Episode GivenEpisode(int id)
        {
            return new Episode { Id = id, SeriesId = _series.Id, SeasonNumber = 2024, Title = $"Scene {id}", AirDate = "2024-01-02" };
        }

        private EpisodeFile GivenEpisodeFile(params int[] episodeIds)
        {
            return new EpisodeFile
            {
                Id = episodeIds.First(),
                SeriesId = _series.Id,
                Series = _series,
                RelativePath = Path.Combine("2024", $"scene{episodeIds.First()}.mp4"),
                Quality = new QualityModel(Quality.WEBDL1080p),
                ReleaseGroup = "FileGroup",
                Episodes = episodeIds.Select(GivenEpisode).ToList()
            };
        }

        private TrackedDownload GivenTrackedDownload(RemoteEpisode remoteEpisode)
        {
            return new TrackedDownload
            {
                RemoteEpisode = remoteEpisode,
                DownloadItem = new DownloadClientItem
                {
                    DownloadId = "ABC",
                    Title = "Studio.Scene",
                    OutputPath = new OsPath(@"C:\Downloads\Studio.Scene".AsOsAgnostic()),
                    DownloadClientInfo = new DownloadClientItemClientInfo { Name = "qBittorrent" }
                }
            };
        }

        private RemoteEpisode GivenRemoteEpisode(Quality quality, params int[] episodeIds)
        {
            return new RemoteEpisode
            {
                Series = _series,
                Episodes = episodeIds.Select(GivenEpisode).ToList(),
                ParsedEpisodeInfo = new ParsedEpisodeInfo { Quality = new QualityModel(quality), ReleaseGroup = "ReleaseGroup" }
            };
        }

        private void WhenCompleted(RemoteEpisode remoteEpisode, params EpisodeFile[] files)
        {
            Subject.Handle(new DownloadCompletedEvent(GivenTrackedDownload(remoteEpisode), _series.Id, files.ToList(), null));
        }

        [Test]
        public void should_send_import_complete_for_tracked_download()
        {
            WhenCompleted(GivenRemoteEpisode(Quality.WEBDL720p, 1), GivenEpisodeFile(1));

            var message = _messages.Should().ContainSingle().Subject;

            message.Message.Should().Be("Studio - 20242024-01-02 - Scene 1 [WEBDL-720p]");
            message.Series.Should().Be(_series);
            message.Episodes.Select(e => e.Id).Should().Equal(1);
            message.EpisodeFiles.Should().HaveCount(1);
            message.DownloadId.Should().Be("ABC");
            message.DownloadClientInfo.Name.Should().Be("qBittorrent");
            message.SourcePath.Should().Be(@"C:\Downloads\Studio.Scene".AsOsAgnostic());
            message.DestinationPath.Should().Be(Path.Combine(_series.Path, "2024"));
            message.ReleaseGroup.Should().Be("ReleaseGroup");
            message.ReleaseQuality.Quality.Should().Be(Quality.WEBDL720p);

            Mocker.GetMock<INotificationStatusService>().Verify(v => v.RecordSuccess(1), Times.Once());
        }

        [Test]
        public void should_use_imported_files_when_download_was_not_matched_to_a_series()
        {
            WhenCompleted(null, GivenEpisodeFile(1));

            var message = _messages.Should().ContainSingle().Subject;

            message.Series.Should().Be(_series);
            message.Episodes.Select(e => e.Id).Should().Equal(1);
            message.ReleaseQuality.Quality.Should().Be(Quality.WEBDL1080p);
            message.ReleaseGroup.Should().Be("FileGroup");
        }

        [Test]
        public void should_use_series_that_was_imported_to_when_download_was_matched_to_another()
        {
            var remoteEpisode = GivenRemoteEpisode(Quality.WEBDL720p, 99);
            remoteEpisode.Series = new Series { Id = 6, Title = "Other" };

            WhenCompleted(remoteEpisode, GivenEpisodeFile(1));

            var message = _messages.Should().ContainSingle().Subject;

            message.Series.Should().Be(_series);
            message.Episodes.Select(e => e.Id).Should().Equal(1);
        }

        [Test]
        public void should_use_file_quality_when_release_quality_is_unknown()
        {
            WhenCompleted(GivenRemoteEpisode(Quality.Unknown, 1), GivenEpisodeFile(1));

            _messages.Single().ReleaseQuality.Quality.Should().Be(Quality.WEBDL1080p);
        }

        [Test]
        public void should_summarize_message_when_many_episodes_were_imported()
        {
            var files = Enumerable.Range(1, 300).Select(id => GivenEpisodeFile(id)).ToArray();

            WhenCompleted(GivenRemoteEpisode(Quality.WEBDL1080p, 1), files);

            var message = _messages.Should().ContainSingle().Subject;

            message.Episodes.Should().HaveCount(300);
            message.Message.Should().Be("Studio - 300 scenes [WEBDL-1080p]");
        }

        [Test]
        public void should_use_remote_episodes_when_there_are_no_files()
        {
            WhenCompleted(GivenRemoteEpisode(Quality.WEBDL1080p, 1));

            var message = _messages.Should().ContainSingle().Subject;

            message.Episodes.Select(e => e.Id).Should().Equal(1);
            message.DestinationPath.Should().Be(_series.Path);
        }

        [Test]
        public void should_not_send_when_series_is_unknown()
        {
            WhenCompleted(null);

            _messages.Should().BeEmpty();
        }

        [Test]
        public void should_only_send_to_notifications_with_matching_tags()
        {
            GivenEnabled(GivenNotification(1, 1), GivenNotification(2, 2));

            WhenCompleted(GivenRemoteEpisode(Quality.WEBDL1080p, 1), GivenEpisodeFile(1));

            _messages.Should().ContainSingle();
            Mocker.GetMock<INotificationStatusService>().Verify(v => v.RecordSuccess(2), Times.Never());
        }

        [Test]
        public void should_record_failure_and_continue_with_next_notification()
        {
            _notification.Setup(n => n.OnImportComplete(It.IsAny<ImportCompleteMessage>())).Throws<InvalidOperationException>();
            GivenEnabled(_notification, GivenNotification(2));

            WhenCompleted(GivenRemoteEpisode(Quality.WEBDL1080p, 1), GivenEpisodeFile(1));

            _messages.Should().ContainSingle();
            Mocker.GetMock<INotificationStatusService>().Verify(v => v.RecordFailure(1, It.IsAny<TimeSpan>()), Times.Once());

            ExceptionVerification.ExpectedWarns(1);
        }

        [Test]
        public void should_send_import_complete_for_untracked_import()
        {
            var sourcePath = @"C:\Downloads\Manual".AsOsAgnostic();

            // A scene that's split over two files is listed twice
            Subject.Handle(new UntrackedDownloadCompletedEvent(_series,
                new List<Episode> { GivenEpisode(1), GivenEpisode(1) },
                new List<EpisodeFile> { GivenEpisodeFile(1) },
                null,
                sourcePath));

            var message = _messages.Should().ContainSingle().Subject;

            message.Episodes.Should().HaveCount(1);
            message.SourcePath.Should().Be(sourcePath);
            message.ReleaseQuality.Quality.Should().Be(Quality.WEBDL1080p);
            message.ReleaseGroup.Should().Be("FileGroup");
        }
    }
}
