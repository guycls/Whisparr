# Dead Code

**Last updated:** 2026-12-19
**Scope:** Code that is still in the repo and can be removed. Delete entries here once they are gone.

Method: the frontend list comes from the import graph, checked against webpack's bundled module list. The backend list comes from scanning compiled assemblies for references. "Verified" means the files were deleted in a scratch copy and everything still built.

---

## 1. Files

The files verified as unused in the 2026-12-19 audit have been deleted.

**Do not delete** `LongPathSupport.cs` or `IpValidation.cs`. They look unused by class name, but the build fails without them.

`src/NzbDrone.Common/Expansive/` (374 lines) is only used by tests, so it can go together with those tests.

---

## 2. Unused SiteRip path (R17)

Matching now goes through `match/start` and `match/progress`. Nothing in the frontend dispatches the older path.

| Side | Remove |
|------|--------|
| Frontend | `fetchTorrentFiles` and `matchSiteRipFiles` in `frontend/src/Store/Actions/siteRipActions.js` |
| Backend | `GET torrent/files` and `POST match` in `src/Whisparr.Api.V3/SiteRip/SiteRipController.cs` |

Check for external callers before removing the endpoints.

---

## 3. Unused members (no production caller)

| Member | Notes |
|--------|-------|
| `QBittorrent.DownloadSiteRip` | |
| `IQueueService.Remove` | |
| `ISiteRipDownloadFileRepository.GetByEpisodeId` | |
| `ISearchProgressService.Clear`, `ISiteRipMatchProgressService.Clear` | Entries expire on their own |
| `ITpdbSceneClient.GetSceneUuid` | Tests only |
| `EpisodeSearchQueryBuilder.GetDefaultQuery` | Tests only |
| `EpisodeRepository.FindOneByAirDate` | Private |
| `EpisodeSearchService.IsMonitored` | Private |
| `NewznabRequestGenerator.FormatDate`, `SupportsAggregatedIdSearch` | Private |
| `QueueController.GetTrackedDownload` | Private |
| `INotificationFactory.OnUpgradeEnabled`, `OnEpisodeFileDeleteForUpgradeEnabled` | The settings still work; `NotificationService` checks them directly |
| `refreshSeriesDetailsUnifiedGrid` in `seriesDetailsActions.js` | Also its handler and the `reconcile` branch |
| `fetchDelayProfileSchema` in `Settings/delayProfiles.js` | Calls an endpoint that does not exist |
| `setJavSeriesPosterOption`, `setJavSeriesOverviewOption` | Not dispatched anywhere; fold into S1 |

### Fields that are assigned but never read

Mostly constructor parameters that can be dropped.

- `AppFolderFactory`: `_startupContext`, `_diskTransferService`
- `GithubUpdatePackageProvider`: `_platformInfo`, `_analyticsService`, `_mainDatabase`
- `InstallUpdateService`: `_osInfo`
- `RefreshSeriesService`: `_autoTaggingService`
- `ProviderStatusServiceBase`: `_logger`
- `TorrentMetadataService`: `_logger`
- `ReleaseProfileService`: `_logger`
- `Parser`: `AnimeReleaseGroupRegex`, `SpecialEpisodeWordRegex`
- `FileNameBuilder`: `EpisodeRegex`, `SeasonRegex`
- `FileNameSampleService`: `_episode2`, `_episode3`
- `WebhookBase`: `_localizationService`
- `MailgunProxy`: `_logger`
- `MediaFileService`: `_logger`
- `IndexerBase`: `_parsingService`
- `RssParser`: `ReplaceEntities`
- `RssSyncService`: `_indexerStatusService`, `_indexerFactory`
- `TorrentRssParserFactory`: `_logger`
- `NewznabRequestGenerator`: `_logger`
- `ImportListBase`: `_configService`, `_parsingService`
- `OtherExtraFileRenamer`: `_logger`, `_seriesService`
- `DownloadEventHub`: `_configService`
- `FloodProxy`: `_logger`
- `AcceptableSizeSpecification`: `_episodeService`
- `BlockedIndexerSpecification`: `_logger`
- `MigrationController`: `_migrationLoggerProvider`
- `ConfigFileProvider`: `HiddenCharacterRegex`
- `MakeDatabaseBackup`: `_logger`
- `LoggingMiddleware`: `_errorHandler`
- `RequestExtensions`: `VALID_SORT_KEYS`, `EXCLUDED_KEYS`

---

## 4. npm packages (not yet tested)

Nothing in the source or webpack config uses these. Remove them in one commit, then run `yarn install`, `yarn lint`, `yarn typecheck` and `yarn build`.

- **Runtime:** `element-class`, `normalize.css`, `react-addons-shallow-compare`, `react-autosuggest`, `react-focus-lock`, `react-slider` (also its entry in `frontend/typings/Globals.d.ts`), `react-tabs`, and `react-custom-scrollbars-2`
- **CSS and build tools left from before Material UI:** `autoprefixer`, `css-loader`, `css-modules-typescript-loader`, `loader-utils`, `mini-css-extract-plugin`, `postcss`, `postcss-color-function`, `postcss-loader`, `postcss-mixins`, `postcss-nested`, `postcss-simple-vars`, `postcss-url`, `style-loader`, `stylelint`, `stylelint-order`, `ts-loader`, `typescript-plugin-css-modules`
- **Related config:** `frontend/build/webpack/css-variables-loader.js`, `frontend/.stylelintrc`, the `typescript-plugin-css-modules` entry in `frontend/tsconfig.json`, and the Stylelint step in `build.sh`, which calls yarn scripts that no longer exist

**Keep:** `@emotion/*` (needed by Material UI), `react-router`, `react-async-script` and `react-dnd-touch-backend` (used by other packages).

---

## 5. Small cleanups

- Commented-out thread pool debug block in `src/NzbDrone.Core/Messaging/Events/EventAggregator.cs`
- Fallback for missing resized images, marked TODO, in `src/Whisparr.Api.V3/MediaCovers/MediaCoverController.cs`
- 297 of 1,887 keys in `en.json` have no text match in the code. Many are notification and download client labels that may be wired up by upstream later, so this is low priority.
