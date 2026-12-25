using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using FluentAssertions;
using Moq;
using NUnit.Framework;
using NzbDrone.Common.Disk;
using NzbDrone.Common.Http;
using NzbDrone.Common.Serializer;
using NzbDrone.Core.Configuration;
using NzbDrone.Core.MediaCover;
using NzbDrone.Core.MediaFiles.EpisodeImport;
using NzbDrone.Core.MediaFiles.EpisodeImport.Manual;
using NzbDrone.Core.Messaging.Commands;
using NzbDrone.Core.MetadataSource;
using NzbDrone.Core.MetadataSource.ThePornDb;
using NzbDrone.Core.Notifications;
using NzbDrone.Core.Notifications.Stash;
using NzbDrone.Core.ProgressMessaging;
using NzbDrone.Core.Test.Framework;
using NzbDrone.Core.Tv;
using NzbDrone.Core.Tv.Commands;

namespace NzbDrone.Core.Test.NotificationTests.Stash
{
    [TestFixture]
    public class StashFullImportServiceFixture : CoreTest<StashFullImportService>
    {
        private StashSettings _stashSettings;
        private Series _series;
        private Episode _episode;
        private List<string> _actions;
        private Dictionary<int, CommandModel> _refreshCommands;
        private HashSet<int> _cancelledRefreshSeriesIds;

        [SetUp]
        public void Setup()
        {
            _actions = new List<string>();
            _refreshCommands = new Dictionary<int, CommandModel>();
            _cancelledRefreshSeriesIds = new HashSet<int>();
            ProgressMessageContext.CancellationToken = CancellationToken.None;

            _stashSettings = new StashSettings
            {
                Host = "localhost",
                Port = 9999,
                ApiKey = "test-key",
                FullImportRootFolder = "/data/root",
                FullImportQualityProfileId = 3
            };

            _series = new Series
            {
                Id = 7,
                TvdbId = 55,
                Title = "Studio",
                Path = "/data/root/Studio"
            };

            _episode = new Episode
            {
                Id = 10,
                SeriesId = 7,
                TvdbId = 123,
                EpisodeFileId = 0,
                Monitored = true
            };

            Mocker.GetMock<IConfigService>()
                .SetupGet(c => c.TpdbApiKey)
                .Returns("test-api-key");

            Mocker.GetMock<INotificationFactory>()
                .Setup(f => f.All())
                .Returns(new List<NotificationDefinition>
                {
                    new NotificationDefinition
                    {
                        Id = 1,
                        Name = "Stash",
                        Implementation = "Stash",
                        Settings = _stashSettings
                    }
                });

            Mocker.GetMock<IAddSeriesService>()
                .Setup(s => s.AddSeries(It.IsAny<Series>()))
                .Callback<Series>(series => _actions.Add("add"))
                .Returns<Series>(series =>
                {
                    series.Id = series.TvdbId == 66 ? 8 : _series.Id;
                    series.Path = series.TvdbId == 66 ? "/data/root/Other" : _series.Path;
                    series.Title = series.TvdbId == 66 ? "Other" : _series.Title;
                    return series;
                });

            Mocker.GetMock<IManageCommandQueue>()
                .Setup(q => q.Push(It.IsAny<RefreshSeriesCommand>(), It.IsAny<CommandPriority>(), It.IsAny<CommandTrigger>()))
                .Returns((RefreshSeriesCommand command, CommandPriority priority, CommandTrigger trigger) =>
                {
                    _actions.Add(command.IsNewSeries ? "refresh-new" : "refresh");
                    var seriesId = command.SeriesIds[0];
                    var model = new CommandModel
                    {
                        Id = seriesId,
                        Body = command,
                        Status = _cancelledRefreshSeriesIds.Contains(seriesId) ? CommandStatus.Cancelled : CommandStatus.Completed
                    };
                    _refreshCommands[model.Id] = model;
                    return model;
                });

            Mocker.GetMock<IManageCommandQueue>()
                .Setup(q => q.Get(It.IsAny<int>()))
                .Returns<int>(id => _refreshCommands[id]);

            Mocker.GetMock<IExecute<ManualImportCommand>>()
                .Setup(s => s.Execute(It.IsAny<ManualImportCommand>()))
                .Callback<ManualImportCommand>(_ => _actions.Add("import"));

            Mocker.GetMock<IEpisodeService>()
                .Setup(s => s.FindEpisodeByTvdbId(_series.Id, 123))
                .Returns(_episode);
        }

        [Test]
        public void should_abort_when_tpdb_api_key_missing()
        {
            Mocker.GetMock<IConfigService>().SetupGet(c => c.TpdbApiKey).Returns(string.Empty);

            var result = Subject.Import();

            result.StudiosAdded.Should().Be(0);
            result.Imported.Should().Be(0);
            Mocker.GetMock<INotificationFactory>().Verify(f => f.All(), Times.Never);
        }

        [Test]
        public void should_abort_when_no_stash_connection()
        {
            Mocker.GetMock<INotificationFactory>()
                .Setup(f => f.All())
                .Returns(new List<NotificationDefinition>());

            var result = Subject.Import();

            result.StudiosAdded.Should().Be(0);
            result.Imported.Should().Be(0);
            Mocker.GetMock<ITpdbSceneClient>().Verify(c => c.GetSceneByUuid(It.IsAny<string>()), Times.Never);
        }

        [Test]
        public void should_add_and_refresh_missing_studio_before_import()
        {
            SetupStashScene();
            Mocker.GetMock<ITpdbSceneClient>()
                .Setup(c => c.GetSceneByUuid("520677d4-7436-4f5a-9b66-d3e1ebc23687"))
                .Returns(new TpdbSceneReference { SceneId = 123, SiteId = 55, Title = "Scene" });
            Mocker.GetMock<ISeriesService>()
                .Setup(s => s.FindByTvdbId(55))
                .Returns((Series)null);
            SetupFile("/data/stash/scene.mp4");

            var result = Subject.Import();

            result.StudiosAdded.Should().Be(1);
            result.Imported.Should().Be(1);
            result.Failed.Should().Be(0);
            _actions.Should().Equal("add", "refresh-new", "import");

            Mocker.GetMock<IAddSeriesService>().Verify(s => s.AddSeries(It.Is<Series>(series =>
                series.TvdbId == 55 &&
                series.Monitored &&
                series.MonitorNewItems == NewItemMonitorTypes.None &&
                series.RootFolderPath == "/data/root" &&
                series.QualityProfileId == 3 &&
                series.AddOptions.SearchForMissingEpisodes == false &&
                series.AddOptions.SearchForCutoffUnmetEpisodes == false &&
                series.AddOptions.EpisodesToMonitor.Contains(123))));

            Mocker.GetMock<IManageCommandQueue>().Verify(q => q.Push(It.Is<RefreshSeriesCommand>(command =>
                command.IsNewSeries &&
                command.SkipThumbnailsWithoutFiles &&
                command.SeriesIds.Contains(_series.Id)),
                It.IsAny<CommandPriority>(),
                It.IsAny<CommandTrigger>()));

            Mocker.GetMock<IExecute<ManualImportCommand>>().Verify(s => s.Execute(It.Is<ManualImportCommand>(command =>
                command.ImportMode == ImportMode.Auto &&
                command.Files.Count == 1 &&
                command.Files[0].Path == "/data/stash/scene.mp4" &&
                command.Files[0].SeriesId == _series.Id &&
                command.Files[0].EpisodeIds.Contains(_episode.Id))));
        }

        [Test]
        public void should_import_into_existing_studio_without_adding_it()
        {
            SetupStashScene();
            Mocker.GetMock<ITpdbSceneClient>()
                .Setup(c => c.GetSceneByUuid("520677d4-7436-4f5a-9b66-d3e1ebc23687"))
                .Returns(new TpdbSceneReference { SceneId = 123, SiteId = 55, Title = "Scene" });
            Mocker.GetMock<ISeriesService>()
                .Setup(s => s.FindByTvdbId(55))
                .Returns(_series);
            SetupFile("/data/stash/scene.mp4");

            var result = Subject.Import();

            result.StudiosAdded.Should().Be(0);
            result.Imported.Should().Be(1);
            _actions.Should().Equal("import");
            Mocker.GetMock<IAddSeriesService>().Verify(s => s.AddSeries(It.IsAny<Series>()), Times.Never);
            Mocker.GetMock<IManageCommandQueue>().Verify(q => q.Push(It.IsAny<RefreshSeriesCommand>(), It.IsAny<CommandPriority>(), It.IsAny<CommandTrigger>()), Times.Never);
            Mocker.GetMock<IEpisodeImageEnrichmentService>().Verify(
                e => e.Enrich(It.IsAny<IEnumerable<Episode>>(), It.IsAny<IEnumerable<Episode>>(), It.IsAny<SceneProgressTracker>(), It.IsAny<bool>()),
                Times.Never);
        }

        [Test]
        public void should_add_thumbnail_to_imported_scene_after_studio_refresh()
        {
            SetupStashScene();
            Mocker.GetMock<ITpdbSceneClient>()
                .Setup(c => c.GetSceneByUuid("520677d4-7436-4f5a-9b66-d3e1ebc23687"))
                .Returns(new TpdbSceneReference { SceneId = 123, SiteId = 55, Title = "Scene" });
            Mocker.GetMock<ISeriesService>()
                .Setup(s => s.FindByTvdbId(55))
                .Returns((Series)null);
            Mocker.GetMock<IEpisodeService>()
                .Setup(s => s.GetEpisode(_episode.Id))
                .Returns(_episode);
            Mocker.GetMock<IEpisodeImageEnrichmentService>()
                .Setup(e => e.Enrich(It.IsAny<IEnumerable<Episode>>(), It.IsAny<IEnumerable<Episode>>(), It.IsAny<SceneProgressTracker>(), It.IsAny<bool>()))
                .Callback<IEnumerable<Episode>, IEnumerable<Episode>, SceneProgressTracker, bool>((episodes, existing, progress, onlyWithFiles) =>
                {
                    _actions.Add("thumbnail");

                    foreach (var episode in episodes)
                    {
                        episode.Images.Add(new MediaCover.MediaCover(MediaCoverTypes.Screenshot, "https://example.com/scene.jpg"));
                    }
                });
            SetupFile("/data/stash/scene.mp4");

            var result = Subject.Import();

            result.Imported.Should().Be(1);
            _actions.Should().Equal("add", "refresh-new", "import", "thumbnail");
            Mocker.GetMock<IEpisodeImageEnrichmentService>().Verify(
                e => e.Enrich(It.Is<IEnumerable<Episode>>(episodes => episodes.Single().Id == _episode.Id), null, null, false),
                Times.Once);
            Mocker.GetMock<IEpisodeService>().Verify(
                s => s.UpdateEpisode(It.Is<Episode>(episode =>
                    episode.Id == _episode.Id &&
                    episode.Images.Any(i => i.RemoteUrl == "https://example.com/scene.jpg"))),
                Times.Once);
        }

        [Test]
        public void should_not_save_scene_when_no_thumbnail_was_found()
        {
            SetupStashScene();
            Mocker.GetMock<ITpdbSceneClient>()
                .Setup(c => c.GetSceneByUuid("520677d4-7436-4f5a-9b66-d3e1ebc23687"))
                .Returns(new TpdbSceneReference { SceneId = 123, SiteId = 55, Title = "Scene" });
            Mocker.GetMock<ISeriesService>()
                .Setup(s => s.FindByTvdbId(55))
                .Returns((Series)null);
            Mocker.GetMock<IEpisodeService>()
                .Setup(s => s.GetEpisode(_episode.Id))
                .Returns(_episode);
            SetupFile("/data/stash/scene.mp4");

            var result = Subject.Import();

            result.Imported.Should().Be(1);
            Mocker.GetMock<IEpisodeImageEnrichmentService>().Verify(
                e => e.Enrich(It.IsAny<IEnumerable<Episode>>(), null, null, false),
                Times.Once);
            Mocker.GetMock<IEpisodeService>().Verify(s => s.UpdateEpisode(It.IsAny<Episode>()), Times.Never);
        }

        [Test]
        public void should_refresh_existing_studio_when_scene_is_missing()
        {
            SetupStashScene();
            Mocker.GetMock<ITpdbSceneClient>()
                .Setup(c => c.GetSceneByUuid("520677d4-7436-4f5a-9b66-d3e1ebc23687"))
                .Returns(new TpdbSceneReference { SceneId = 123, SiteId = 55, Title = "Scene" });
            Mocker.GetMock<ISeriesService>()
                .Setup(s => s.FindByTvdbId(55))
                .Returns(_series);

            var calls = 0;
            Mocker.GetMock<IEpisodeService>()
                .Setup(s => s.FindEpisodeByTvdbId(_series.Id, 123))
                .Returns(() =>
                {
                    calls++;
                    return calls == 1 ? null : _episode;
                });
            SetupFile("/data/stash/scene.mp4");

            var result = Subject.Import();

            result.StudiosAdded.Should().Be(0);
            result.Imported.Should().Be(1);
            _actions.Should().Equal("refresh", "import");
            Mocker.GetMock<IAddSeriesService>().Verify(s => s.AddSeries(It.IsAny<Series>()), Times.Never);
        }

        [Test]
        public void should_refresh_studio_only_once_when_several_scenes_stay_missing()
        {
            SetupStashScenes();
            Mocker.GetMock<ITpdbSceneClient>()
                .Setup(c => c.GetSceneByUuid(It.IsAny<string>()))
                .Returns<string>(uuid => new TpdbSceneReference
                {
                    SceneId = uuid.StartsWith("520677d4") ? 901 : 902,
                    SiteId = 55,
                    Title = "Scene"
                });
            Mocker.GetMock<ISeriesService>()
                .Setup(s => s.FindByTvdbId(55))
                .Returns(_series);

            var result = Subject.Import();

            result.Failed.Should().Be(2);
            _actions.Should().Equal("refresh");
        }

        [Test]
        public void should_skip_scene_when_tpdb_cannot_resolve_it()
        {
            SetupStashScene();
            Mocker.GetMock<ITpdbSceneClient>()
                .Setup(c => c.GetSceneByUuid(It.IsAny<string>()))
                .Returns((TpdbSceneReference)null);

            var result = Subject.Import();

            result.Skipped.Should().BeGreaterOrEqualTo(1);
            result.Imported.Should().Be(0);
            result.StudiosAdded.Should().Be(0);
            Mocker.GetMock<IAddSeriesService>().Verify(s => s.AddSeries(It.IsAny<Series>()), Times.Never);
        }

        [Test]
        public void should_skip_scene_when_file_is_not_on_disk()
        {
            SetupStashScene();
            Mocker.GetMock<ITpdbSceneClient>()
                .Setup(c => c.GetSceneByUuid("520677d4-7436-4f5a-9b66-d3e1ebc23687"))
                .Returns(new TpdbSceneReference { SceneId = 123, SiteId = 55, Title = "Scene" });
            Mocker.GetMock<ISeriesService>()
                .Setup(s => s.FindByTvdbId(55))
                .Returns(_series);
            Mocker.GetMock<IDiskProvider>()
                .Setup(d => d.FileExists(It.IsAny<string>()))
                .Returns(false);

            var result = Subject.Import();

            result.Skipped.Should().BeGreaterOrEqualTo(1);
            result.Imported.Should().Be(0);
            Mocker.GetMock<IExecute<ManualImportCommand>>().Verify(s => s.Execute(It.IsAny<ManualImportCommand>()), Times.Never);
        }

        [Test]
        public void should_import_each_scene_before_resolving_the_next()
        {
            SetupStashScenes();
            Mocker.GetMock<ITpdbSceneClient>()
                .Setup(c => c.GetSceneByUuid(It.IsAny<string>()))
                .Returns<string>(uuid =>
                {
                    _actions.Add("resolve");
                    return uuid == "520677d4-7436-4f5a-9b66-d3e1ebc23687"
                        ? new TpdbSceneReference { SceneId = 123, SiteId = 55, Title = "Scene" }
                        : new TpdbSceneReference { SceneId = 456, SiteId = 55, Title = "Scene 2" };
                });
            Mocker.GetMock<ISeriesService>()
                .Setup(s => s.FindByTvdbId(55))
                .Returns((Series)null);
            Mocker.GetMock<IEpisodeService>()
                .Setup(s => s.FindEpisodeByTvdbId(_series.Id, 456))
                .Returns(new Episode
                {
                    Id = 11,
                    SeriesId = 7,
                    TvdbId = 456,
                    EpisodeFileId = 0,
                    Monitored = false
                });
            SetupFile("/data/stash/scene.mp4");
            SetupFile("/data/stash/scene2.mp4");

            var result = Subject.Import();

            result.StudiosAdded.Should().Be(1);
            result.Imported.Should().Be(2);
            result.Failed.Should().Be(0);
            _actions.Should().Equal("resolve", "add", "refresh-new", "import", "resolve", "import");
            Mocker.GetMock<IAddSeriesService>().Verify(s => s.AddSeries(It.IsAny<Series>()), Times.Once);
            Mocker.GetMock<IEpisodeService>().Verify(s => s.SetEpisodeMonitored(11, true), Times.Once);
        }

        [Test]
        public void should_continue_with_other_studios_when_one_refresh_is_cancelled()
        {
            SetupStashScenes(
                new StashSceneSpec("9", "Scene", "/data/stash/scene.mp4", "520677d4-7436-4f5a-9b66-d3e1ebc23687"),
                new StashSceneSpec("10", "Scene 2", "/data/stash/scene2.mp4", "aaaaaaaa-7436-4f5a-9b66-d3e1ebc23687"),
                new StashSceneSpec("11", "Scene 3", "/data/stash/scene3.mp4", "bbbbbbbb-7436-4f5a-9b66-d3e1ebc23687"));

            Mocker.GetMock<ITpdbSceneClient>()
                .Setup(c => c.GetSceneByUuid(It.IsAny<string>()))
                .Returns<string>(uuid =>
                {
                    _actions.Add("resolve");

                    if (uuid == "520677d4-7436-4f5a-9b66-d3e1ebc23687")
                    {
                        return new TpdbSceneReference { SceneId = 123, SiteId = 55, Title = "Scene" };
                    }

                    if (uuid == "aaaaaaaa-7436-4f5a-9b66-d3e1ebc23687")
                    {
                        return new TpdbSceneReference { SceneId = 124, SiteId = 55, Title = "Scene 2" };
                    }

                    return new TpdbSceneReference { SceneId = 789, SiteId = 66, Title = "Other" };
                });
            Mocker.GetMock<ISeriesService>()
                .Setup(s => s.FindByTvdbId(It.IsAny<int>()))
                .Returns((Series)null);
            Mocker.GetMock<IEpisodeService>()
                .Setup(s => s.FindEpisodeByTvdbId(8, 789))
                .Returns(new Episode
                {
                    Id = 20,
                    SeriesId = 8,
                    TvdbId = 789,
                    EpisodeFileId = 0,
                    Monitored = true
                });
            SetupFile("/data/stash/scene.mp4");
            SetupFile("/data/stash/scene2.mp4");
            SetupFile("/data/stash/scene3.mp4");
            _cancelledRefreshSeriesIds.Add(_series.Id);

            var result = Subject.Import();

            result.StudiosAdded.Should().Be(2);
            result.Imported.Should().Be(1);
            result.Skipped.Should().Be(2);
            result.Failed.Should().Be(0);
            _actions.Should().Equal("resolve", "add", "refresh-new", "resolve", "resolve", "add", "refresh-new", "import");
            Mocker.GetMock<IExecute<ManualImportCommand>>().Verify(
                s => s.Execute(It.Is<ManualImportCommand>(command =>
                    command.Files[0].SeriesId == 8 &&
                    command.Files[0].EpisodeIds.Contains(20))),
                Times.Once);
        }

        [Test]
        public void should_cancel_studio_refresh_and_stop_when_import_is_cancelled()
        {
            SetupStashScene();
            Mocker.GetMock<ITpdbSceneClient>()
                .Setup(c => c.GetSceneByUuid("520677d4-7436-4f5a-9b66-d3e1ebc23687"))
                .Returns(new TpdbSceneReference { SceneId = 123, SiteId = 55, Title = "Scene" });
            Mocker.GetMock<ISeriesService>()
                .Setup(s => s.FindByTvdbId(55))
                .Returns((Series)null);

            var cancellation = new CancellationTokenSource();
            ProgressMessageContext.CancellationToken = cancellation.Token;
            Mocker.GetMock<IManageCommandQueue>()
                .Setup(q => q.Get(It.IsAny<int>()))
                .Callback(() => cancellation.Cancel())
                .Returns(new CommandModel { Id = _series.Id, Status = CommandStatus.Started });

            try
            {
                Action act = () => Subject.Import();
                act.Should().Throw<OperationCanceledException>();
            }
            finally
            {
                ProgressMessageContext.CancellationToken = CancellationToken.None;
            }

            Mocker.GetMock<IManageCommandQueue>().Verify(q => q.Cancel(_series.Id), Times.Once);
            Mocker.GetMock<IExecute<ManualImportCommand>>().Verify(s => s.Execute(It.IsAny<ManualImportCommand>()), Times.Never);
        }

        [Test]
        public void should_fail_new_studio_when_root_folder_is_not_configured()
        {
            _stashSettings.FullImportRootFolder = null;
            _stashSettings.FullImportQualityProfileId = 0;
            SetupStashScene();
            Mocker.GetMock<ITpdbSceneClient>()
                .Setup(c => c.GetSceneByUuid("520677d4-7436-4f5a-9b66-d3e1ebc23687"))
                .Returns(new TpdbSceneReference { SceneId = 123, SiteId = 55, Title = "Scene" });
            Mocker.GetMock<ISeriesService>()
                .Setup(s => s.FindByTvdbId(55))
                .Returns((Series)null);

            var result = Subject.Import();

            result.Failed.Should().BeGreaterOrEqualTo(1);
            result.StudiosAdded.Should().Be(0);
            result.Imported.Should().Be(0);
            Mocker.GetMock<IAddSeriesService>().Verify(s => s.AddSeries(It.IsAny<Series>()), Times.Never);
        }

        private void SetupStashScenes()
        {
            SetupStashScenes(
                new StashSceneSpec("9", "Scene", "/data/stash/scene.mp4", "520677d4-7436-4f5a-9b66-d3e1ebc23687"),
                new StashSceneSpec("10", "Scene 2", "/data/stash/scene2.mp4", "aaaaaaaa-7436-4f5a-9b66-d3e1ebc23687"));
        }

        private void SetupStashScenes(params StashSceneSpec[] specs)
        {
            var json = Json.ToJson(new StashGraphQlResponse
            {
                Data = new StashGraphQlData
                {
                    FindScenes = new StashFindScenesResult
                    {
                        Count = specs.Length,
                        Scenes = new List<StashScene>(Array.ConvertAll(specs, spec => new StashScene
                        {
                            Id = spec.Id,
                            Title = spec.Title,
                            Files = new List<StashSceneFile>
                            {
                                new StashSceneFile { Path = spec.Path, Basename = spec.Title }
                            },
                            StashIds = new List<StashSceneStashId>
                            {
                                new StashSceneStashId
                                {
                                    Endpoint = StashProxy.TpdbEndpoint,
                                    StashId = spec.StashId
                                }
                            }
                        }))
                    }
                }
            });

            Mocker.GetMock<IHttpClient>()
                .Setup(c => c.Post(It.IsAny<HttpRequest>()))
                .Returns<HttpRequest>(r => new HttpResponse(r, new HttpHeader(), json));
        }

        private void SetupStashScene()
        {
            var json = Json.ToJson(new StashGraphQlResponse
            {
                Data = new StashGraphQlData
                {
                    FindScenes = new StashFindScenesResult
                    {
                        Count = 1,
                        Scenes = new List<StashScene>
                        {
                            new StashScene
                            {
                                Id = "9",
                                Title = "Scene",
                                Files = new List<StashSceneFile>
                                {
                                    new StashSceneFile { Path = "/data/stash/scene.mp4", Basename = "scene.mp4" }
                                },
                                StashIds = new List<StashSceneStashId>
                                {
                                    new StashSceneStashId
                                    {
                                        Endpoint = StashProxy.TpdbEndpoint,
                                        StashId = "520677d4-7436-4f5a-9b66-d3e1ebc23687"
                                    }
                                }
                            }
                        }
                    }
                }
            });

            Mocker.GetMock<IHttpClient>()
                .Setup(c => c.Post(It.IsAny<HttpRequest>()))
                .Returns<HttpRequest>(r => new HttpResponse(r, new HttpHeader(), json));
        }

        private sealed class StashSceneSpec
        {
            public StashSceneSpec(string id, string title, string path, string stashId)
            {
                Id = id;
                Title = title;
                Path = path;
                StashId = stashId;
            }

            public string Id { get; }
            public string Title { get; }
            public string Path { get; }
            public string StashId { get; }
        }

        private void SetupFile(string path)
        {
            Mocker.GetMock<IDiskProvider>()
                .Setup(d => d.FileExists(path))
                .Returns(true);
            Mocker.GetMock<IDiskProvider>()
                .Setup(d => d.GetFileSize(path))
                .Returns(1000);
        }
    }
}
