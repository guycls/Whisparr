# Recommendations

**Last updated:** 2026-12-19
**Scope:** Open items only. R numbers are stable and not reused, so gaps are finished or dropped items.

Each item says how it was confirmed: **tested** (reproduced or measured) or **code review** (read, not profiled).

---

## P1: Significant

### R22. Frontend bundle size

Measured on production builds, all scripts, gzipped. Savings are cumulative.

| Step | Total |
|------|-------|
| Today | 789 KB |
| Skip moment locale files (136 files, never selected) with webpack's `IgnorePlugin` | About 733 KB |
| Import `@microsoft/signalr` instead of `@microsoft/signalr/dist/browser/signalr.js` in `frontend/src/Components/SignalRConnector.js` | 677 KB |

The SignalR step was measured with a webpack alias. Check that live updates still work after changing the import.

### R5. Share RSS snapshot between sync and API

| | |
|---|---|
| **Confirmed** | Code review |
| **Files** | `src/Whisparr.Api.V3/Indexers/ReleaseController.cs` (`GetRss`) |
| | `src/NzbDrone.Core/Indexers/RssSyncService.cs` |
| **Problem** | `GET /release` with no search params fetches every RSS feed and runs the full decision pipeline during the request, repeating the scheduled sync. |
| **Fix** | Keep the last sync result with a timestamp and return it while fresh. |

### R23. Stash full import reloads the studio for every scene

| | |
|---|---|
| **Confirmed** | Code review |
| **Files** | `src/NzbDrone.Core/Notifications/Stash/StashFullImportService.cs:506` (`FindEpisode`) |
| **Problem** | Loads all of a studio's episodes to find one by `TvdbId`, for every Stash scene. |
| **Fix** | Query by series and `TvdbId`, or cache a lookup per studio and clear it after a studio refresh. `ImportScene` also passes 8 arguments around; a run-state object would tidy that up. |

---

## P2: Incremental

Confirmed by code review only, unless noted.

| ID | Files | Problem | Fix |
|----|-------|---------|-----|
| R24 | `frontend/src/Series/Details/SeriesDetailsConnector.js:443-460` | The unified grid loads scene order and visible pages, but a first page is fetched too | Remove it after moving the remaining readers of `unifiedGrid.items`: `useEpisode`, `InteractiveSearchConnector`, `getSeriesDetailsSelectableEpisodes`, `SiteRipMatchingView` |
| R25 | `frontend/src/App/AppRoutes.tsx` | No route is lazy-loaded, so every page is downloaded on first load | `React.lazy` per route, starting with Settings |
| R10 | `src/NzbDrone.Core/Download/TrackedDownloads/DownloadMonitoringService.cs` (`Refresh`) | Download clients are polled one after another | Poll in parallel with a timeout per client |
| R11 | `DownloadMonitoringService.cs`, `TrackedDownloadService.cs` (`TrackDownload`) | Active downloads repeat all history and database work when nothing changed | Compare with the cached item and skip |
| R12 | `src/NzbDrone.Core/ImportLists/ImportListSyncService.cs` (`ProcessListItems`) | Linear lookups per item; loads a whole series to monitor one episode | `HashSet`/`Dictionary`; query the single episode |
| R13 | `src/NzbDrone.Core/MediaCover/MediaCoverProxy.cs:44` | Clears expired entries on every `RegisterUrl` call | Sweep periodically |
| R14 | `src/Whisparr.Api.V3/MediaCovers/MediaCoverController.cs` | Disk checks per image and no cache headers set here | `Cache-Control` plus `Last-Modified` from the file |
| R15 | New migration | Default sort is `AirDateUtc`; the existing index is `(SeriesId, AirDate)` | Index `(SeriesId, AirDateUtc)` |
| R16 | `src/NzbDrone.Core/Indexers/RssSyncService.cs:70` | Blocks a command worker thread on async work | Async handler, if the command framework allows it |
| R18 | `src/NzbDrone.Core/Queue/QueueService.cs` (`Handle`) | Publishes `QueueUpdatedEvent` on every refresh | Publish only when the queue changed |

---

## Simplifications

| ID | Files | Duplication | Suggestion |
|----|-------|-------------|------------|
| S1 | `frontend/src/Store/Actions/javSeriesIndexActions.js` (341 lines), `seriesIndexActions.js` | Same file apart from section names and the newer card size code | One factory that takes the section name |
| S2 | `src/NzbDrone.Core/IndexerSearch/SearchProgressService.cs`, `src/NzbDrone.Core/SiteRip/SiteRipMatchProgressService.cs` | Same cache, guards and start/complete/fail/get logic | Shared generic base class |
| S3 | `frontend/src/Store/Actions/releaseActions.js`, `siteRipActions.js` | Same search progress polling code | Shared polling helper |
