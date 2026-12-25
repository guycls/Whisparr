using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Threading;
using NLog;
using NzbDrone.Common.Disk;
using NzbDrone.Common.Extensions;
using NzbDrone.Common.Instrumentation.Extensions;
using NzbDrone.Core.Configuration;
using NzbDrone.Core.Exceptions;
using NzbDrone.Core.Languages;
using NzbDrone.Core.MediaCover;
using NzbDrone.Core.MediaFiles.EpisodeImport;
using NzbDrone.Core.MediaFiles.EpisodeImport.Manual;
using NzbDrone.Core.Messaging.Commands;
using NzbDrone.Core.MetadataSource;
using NzbDrone.Core.MetadataSource.ThePornDb;
using NzbDrone.Core.Qualities;
using NzbDrone.Core.Tv;
using NzbDrone.Core.Tv.Commands;

namespace NzbDrone.Core.Notifications.Stash
{
    public interface IStashFullImportService
    {
        StashFullImportResult Import();
    }

    public class StashFullImportService : IStashFullImportService, IExecute<StashFullImportCommand>
    {
        private const int PageSize = 100;

        private readonly INotificationFactory _notificationFactory;
        private readonly IConfigService _configService;
        private readonly ITpdbSceneClient _tpdbSceneClient;
        private readonly StashProxy _stashProxy;
        private readonly IDiskProvider _diskProvider;
        private readonly ISeriesService _seriesService;
        private readonly IEpisodeService _episodeService;
        private readonly IAddSeriesService _addSeriesService;
        private readonly IManageCommandQueue _commandQueueManager;
        private readonly IExecute<ManualImportCommand> _manualImport;
        private readonly IEpisodeImageEnrichmentService _episodeImageEnrichment;
        private readonly Logger _logger;

        public StashFullImportService(INotificationFactory notificationFactory,
                                      IConfigService configService,
                                      ITpdbSceneClient tpdbSceneClient,
                                      StashProxy stashProxy,
                                      IDiskProvider diskProvider,
                                      ISeriesService seriesService,
                                      IEpisodeService episodeService,
                                      IAddSeriesService addSeriesService,
                                      IManageCommandQueue commandQueueManager,
                                      IExecute<ManualImportCommand> manualImport,
                                      IEpisodeImageEnrichmentService episodeImageEnrichment,
                                      Logger logger)
        {
            _notificationFactory = notificationFactory;
            _configService = configService;
            _tpdbSceneClient = tpdbSceneClient;
            _stashProxy = stashProxy;
            _diskProvider = diskProvider;
            _seriesService = seriesService;
            _episodeService = episodeService;
            _addSeriesService = addSeriesService;
            _commandQueueManager = commandQueueManager;
            _manualImport = manualImport;
            _episodeImageEnrichment = episodeImageEnrichment;
            _logger = logger;
        }

        public void Execute(StashFullImportCommand message)
        {
            Import();
        }

        public StashFullImportResult Import()
        {
            var run = new ImportRun();

            if (_configService.TpdbApiKey.IsNullOrWhiteSpace())
            {
                _logger.Warn("Stash full import aborted: TPDB API key is not configured");
                return run.Result;
            }

            var settings = GetStashSettings();

            if (settings == null)
            {
                _logger.Warn("Stash full import aborted: no Stash connection found");
                return run.Result;
            }

            _logger.ProgressInfo("Starting full Stash import with {0}", settings.Address);

            List<StashScene> scenes;

            try
            {
                scenes = FetchTpdbScenes(settings);
            }
            catch (Exception ex)
            {
                _logger.Error(ex, "Full import: failed to query Stash");
                return run.Result;
            }

            _logger.ProgressInfo("Full import: found {0} Stash scenes with ThePornDB metadata", scenes.Count);

            for (var i = 0; i < scenes.Count; i++)
            {
                CommandCancellation.ThrowIfCancelled();
                _logger.ProgressTrace("Full import: scene {0}/{1}", i + 1, scenes.Count);
                ProcessScene(run, settings, scenes[i]);
            }

            _logger.ProgressInfo(
                "Full Stash import completed: {0} studios added, {1} imported, {2} skipped, {3} failed",
                run.Result.StudiosAdded,
                run.Result.Imported,
                run.Result.Skipped,
                run.Result.Failed);

            return run.Result;
        }

        private List<StashScene> FetchTpdbScenes(StashSettings settings)
        {
            var scenes = new List<StashScene>();
            var seen = new HashSet<string>(StringComparer.Ordinal);
            var page = 1;

            while (true)
            {
                CommandCancellation.ThrowIfCancelled();

                var batch = _stashProxy.FindTpdbScenes(settings, page, PageSize);
                var batchScenes = batch?.Scenes;

                if (batchScenes == null || batchScenes.Count == 0)
                {
                    break;
                }

                var added = 0;

                foreach (var scene in batchScenes)
                {
                    if (scene?.Id == null || !seen.Add(scene.Id))
                    {
                        continue;
                    }

                    scenes.Add(scene);
                    added++;
                }

                if (added == 0)
                {
                    break;
                }

                if (batch.Count > 0 && scenes.Count >= batch.Count)
                {
                    break;
                }

                if (batchScenes.Count < PageSize)
                {
                    break;
                }

                page++;
            }

            return scenes;
        }

        private void ProcessScene(ImportRun run, StashSettings settings, StashScene scene)
        {
            if (scene.Files == null || !scene.Files.Any())
            {
                _logger.Debug("Full import: Stash scene {0} has no files", scene.Id);
                run.Result.Skipped++;
                return;
            }

            var stashId = GetTpdbStashId(scene);

            if (stashId.IsNullOrWhiteSpace())
            {
                _logger.Debug("Full import: Stash scene {0} has no ThePornDB stash id", scene.Id);
                run.Result.Skipped++;
                return;
            }

            TpdbSceneReference reference;

            try
            {
                reference = _tpdbSceneClient.GetSceneByUuid(stashId);
            }
            catch (Exception ex)
            {
                _logger.Error(ex, "Full import: failed to resolve Stash scene {0} ({1})", scene.Id, stashId);
                run.Result.Failed++;
                return;
            }

            if (reference == null || reference.SceneId <= 0 || reference.SiteId <= 0)
            {
                _logger.Debug("Full import: ThePornDB did not resolve Stash scene {0} ({1})", scene.Id, stashId);
                run.Result.Skipped++;
                return;
            }

            if (run.ImportedSceneIds.Contains(reference.SceneId))
            {
                _logger.Debug("Full import: scene {0} was already imported in this run", reference.SceneId);
                run.Result.Skipped++;
                return;
            }

            ImportScene(
                run,
                settings,
                new StashSceneCandidate
                {
                    SceneId = reference.SceneId,
                    SiteId = reference.SiteId,
                    Title = reference.Title,
                    Files = scene.Files
                });
        }

        private void ImportScene(ImportRun run, StashSettings settings, StashSceneCandidate scene)
        {
            if (run.RefreshCancelledSiteIds.Contains(scene.SiteId))
            {
                _logger.Debug("Full import: skipping studio {0} because its refresh was cancelled", scene.SiteId);
                run.Result.Skipped++;
                return;
            }

            if (run.StudiosMissingSettings.Contains(scene.SiteId))
            {
                run.Result.Failed++;
                return;
            }

            var addedStudio = false;

            if (!run.Studios.TryGetValue(scene.SiteId, out var series))
            {
                try
                {
                    series = _seriesService.FindByTvdbId(scene.SiteId);
                }
                catch (Exception ex)
                {
                    _logger.Error(ex, "Full import: failed to look up studio {0}", scene.SiteId);
                    run.Result.Failed++;
                    return;
                }
            }

            if (series == null)
            {
                if (settings.FullImportRootFolder.IsNullOrWhiteSpace() || settings.FullImportQualityProfileId <= 0)
                {
                    _logger.Warn("Full import: studio {0} is not in Whisparr and the Stash full import root folder or quality profile is not set", scene.SiteId);
                    run.StudiosMissingSettings.Add(scene.SiteId);
                    run.Result.Failed++;
                    return;
                }

                try
                {
                    series = _addSeriesService.AddSeries(new Series
                    {
                        TvdbId = scene.SiteId,
                        Title = scene.Title.IsNotNullOrWhiteSpace() ? scene.Title : $"Site {scene.SiteId}",
                        Monitored = true,
                        MonitorNewItems = NewItemMonitorTypes.None,
                        RootFolderPath = settings.FullImportRootFolder,
                        QualityProfileId = settings.FullImportQualityProfileId,
                        AddOptions = new AddSeriesOptions
                        {
                            SearchForMissingEpisodes = false,
                            SearchForCutoffUnmetEpisodes = false,
                            Monitor = MonitorTypes.Existing,
                            EpisodesToMonitor = new List<int> { scene.SceneId }
                        }
                    });

                    if (series == null)
                    {
                        _logger.Warn("Full import: studio {0} was not added", scene.SiteId);
                        run.Result.Failed++;
                        return;
                    }

                    run.Result.StudiosAdded++;
                    addedStudio = true;
                    run.StudiosAdded.Add(scene.SiteId);
                    run.Studios[scene.SiteId] = series;
                    _logger.Info("Full import: added studio {0} ({1})", series.Title, scene.SiteId);
                }
                catch (Exception ex)
                {
                    _logger.Error(ex, "Full import: failed to add studio {0}", scene.SiteId);
                    run.Result.Failed++;
                    return;
                }
            }
            else
            {
                run.Studios[scene.SiteId] = series;
            }

            Episode episode = null;

            if (!addedStudio)
            {
                try
                {
                    episode = _episodeService.FindEpisodeByTvdbId(series.Id, scene.SceneId);
                }
                catch (Exception ex)
                {
                    _logger.Error(ex, "Full import: failed to load scenes for studio {0}", series.Title);
                    run.Result.Failed++;
                    return;
                }
            }

            if (episode == null && !run.RefreshedSiteIds.Contains(scene.SiteId))
            {
                var refreshStatus = RefreshStudio(series, addedStudio);

                if (refreshStatus == CommandStatus.Cancelled || refreshStatus == CommandStatus.Aborted)
                {
                    _logger.Info("Full import: studio refresh cancelled for {0}", series.Title);
                    run.RefreshCancelledSiteIds.Add(scene.SiteId);
                    run.Result.Skipped++;
                    return;
                }

                if (refreshStatus != CommandStatus.Completed)
                {
                    run.Result.Failed++;
                    return;
                }

                run.RefreshedSiteIds.Add(scene.SiteId);

                try
                {
                    series = _seriesService.GetSeries(series.Id) ?? series;
                    run.Studios[scene.SiteId] = series;
                    episode = _episodeService.FindEpisodeByTvdbId(series.Id, scene.SceneId);
                }
                catch (Exception ex)
                {
                    _logger.Error(ex, "Full import: failed to load scenes for studio {0}", series.Title);
                    run.Result.Failed++;
                    return;
                }
            }

            if (episode == null)
            {
                _logger.Debug("Full import: studio {0} has no scene {1} after refresh", scene.SiteId, scene.SceneId);
                run.Result.Failed++;
                return;
            }

            if (episode.EpisodeFileId > 0)
            {
                _logger.Debug("Full import: scene {0} already has a file", scene.SceneId);
                run.Result.Skipped++;
                return;
            }

            var filePath = SelectBestFilePath(settings, scene.Files, series.Path);

            if (filePath.IsNullOrWhiteSpace())
            {
                _logger.Debug("Full import: no accessible file on disk for scene {0}", scene.SceneId);
                run.Result.Skipped++;
                return;
            }

            if (run.StudiosAdded.Contains(scene.SiteId) && !episode.Monitored)
            {
                _episodeService.SetEpisodeMonitored(episode.Id, true);
            }

            _logger.Info("Full import: importing scene {0} from {1}", scene.SceneId, filePath);

            try
            {
                _manualImport.Execute(new ManualImportCommand
                {
                    Files = new List<ManualImportFile>
                    {
                        new ManualImportFile
                        {
                            Path = filePath,
                            FolderName = new DirectoryInfo(filePath).Name,
                            SeriesId = series.Id,
                            EpisodeIds = new List<int> { episode.Id },
                            Quality = new QualityModel(Quality.Unknown),
                            Languages = new List<Language> { Language.Unknown }
                        }
                    },
                    ImportMode = ImportMode.Auto
                });

                run.ImportedSceneIds.Add(scene.SceneId);
                run.Result.Imported++;
                _logger.ProgressInfo("Full import: imported scene {0} for {1}", scene.SceneId, series.Title);
            }
            catch (Exception ex)
            {
                _logger.Error(ex, "Full import: failed to import scene {0} for {1}", scene.SceneId, series.Title);
                run.Result.Failed++;
                return;
            }

            // The studio refresh skipped thumbnails for scenes without a file, this one included.
            if (run.RefreshedSiteIds.Contains(scene.SiteId))
            {
                AddThumbnail(episode.Id, scene.SceneId);
            }
        }

        private void AddThumbnail(int episodeId, int sceneId)
        {
            try
            {
                var episode = _episodeService.GetEpisode(episodeId);

                if (episode == null)
                {
                    return;
                }

                var before = GetScreenshotUrl(episode);

                _episodeImageEnrichment.Enrich(new List<Episode> { episode });

                var after = GetScreenshotUrl(episode);

                if (after.IsNotNullOrWhiteSpace() && after != before)
                {
                    _episodeService.UpdateEpisode(episode);
                }
            }
            catch (OperationCanceledException)
            {
                throw;
            }
            catch (Exception ex)
            {
                _logger.Debug(ex, "Full import: failed to add a thumbnail for scene {0}", sceneId);
            }
        }

        private static string GetScreenshotUrl(Episode episode)
        {
            return episode.Images?
                .FirstOrDefault(i => i.CoverType == MediaCoverTypes.Screenshot && i.RemoteUrl.IsNotNullOrWhiteSpace())
                ?.RemoteUrl;
        }

        private CommandStatus RefreshStudio(Series series, bool isNewSeries)
        {
            _logger.ProgressInfo("Full import: refreshing studio {0}", series.Title);

            CommandModel command;

            try
            {
                command = _commandQueueManager.Push(new RefreshSeriesCommand(new List<int> { series.Id }, isNewSeries)
                {
                    SkipThumbnailsWithoutFiles = true
                });
            }
            catch (Exception ex)
            {
                _logger.Error(ex, "Full import: failed to queue refresh for studio {0}", series.Title);
                return CommandStatus.Failed;
            }

            try
            {
                return WaitForStudioRefresh(command);
            }
            catch (OperationCanceledException)
            {
                throw;
            }
            catch (Exception ex)
            {
                _logger.Error(ex, "Full import: failed to refresh studio {0}", series.Title);
                return CommandStatus.Failed;
            }
        }

        private CommandStatus WaitForStudioRefresh(CommandModel command)
        {
            while (true)
            {
                CancelRefreshIfImportCancelled(command.Id);

                var current = _commandQueueManager.Get(command.Id) ?? command;

                if (current.Status != CommandStatus.Queued && current.Status != CommandStatus.Started)
                {
                    return current.Status;
                }

                CancelRefreshIfImportCancelled(command.Id);
                Thread.Sleep(100);
            }
        }

        private void CancelRefreshIfImportCancelled(int commandId)
        {
            if (!CommandCancellation.Token.IsCancellationRequested)
            {
                return;
            }

            try
            {
                _commandQueueManager.Cancel(commandId);
            }
            catch (NzbDroneClientException)
            {
            }

            CommandCancellation.ThrowIfCancelled();
        }

        private StashSettings GetStashSettings()
        {
            var definition = _notificationFactory.All()
                .FirstOrDefault(n => n.Implementation.Equals("Stash", StringComparison.InvariantCultureIgnoreCase));

            if (definition?.Settings is not StashSettings settings || !settings.IsValid)
            {
                return null;
            }

            return settings;
        }

        private static string GetTpdbStashId(StashScene scene)
        {
            return scene?.StashIds?
                .FirstOrDefault(id => StashProxy.TpdbEndpoint.Equals(id.Endpoint, StringComparison.OrdinalIgnoreCase))
                ?.StashId;
        }

        private string SelectBestFilePath(StashSettings settings, List<StashSceneFile> files, string seriesPath)
        {
            var existingPaths = files
                .Select(f => StashPathMapper.MapFromStashPath(settings, f.Path, _logger))
                .Where(p => _diskProvider.FileExists(p))
                .ToList();

            if (!existingPaths.Any())
            {
                return null;
            }

            var underSeries = existingPaths.FirstOrDefault(p => seriesPath.IsParentPath(p));

            if (underSeries != null)
            {
                return underSeries;
            }

            return existingPaths
                .OrderByDescending(p => _diskProvider.GetFileSize(p))
                .First();
        }

        private class ImportRun
        {
            public Dictionary<int, Series> Studios { get; } = new Dictionary<int, Series>();
            public HashSet<int> StudiosAdded { get; } = new HashSet<int>();
            public HashSet<int> StudiosMissingSettings { get; } = new HashSet<int>();
            public HashSet<int> RefreshedSiteIds { get; } = new HashSet<int>();
            public HashSet<int> RefreshCancelledSiteIds { get; } = new HashSet<int>();
            public HashSet<int> ImportedSceneIds { get; } = new HashSet<int>();
            public StashFullImportResult Result { get; } = new StashFullImportResult();
        }

        private class StashSceneCandidate
        {
            public int SceneId { get; set; }
            public int SiteId { get; set; }
            public string Title { get; set; }
            public List<StashSceneFile> Files { get; set; }
        }
    }
}
