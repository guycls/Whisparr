# Recommendations

**Last updated:** 2026-12-19
**Scope:** Open items only. R numbers are stable and not reused, so gaps are finished or dropped items.

Each item says how it was confirmed: **tested** (reproduced or measured) or **code review** (read, not profiled).

---

## P1: Significant

### R5. Share RSS snapshot between sync and API

| | |
|---|---|
| **Confirmed** | Code review |
| **Files** | `src/Whisparr.Api.V3/Indexers/ReleaseController.cs` (`GetRss`) |
| | `src/NzbDrone.Core/Indexers/RssSyncService.cs` |
| **Problem** | `GET /release` with no search params fetches every RSS feed and runs the full decision pipeline during the request, repeating the scheduled sync. |
| **Fix** | Keep the last sync result with a timestamp and return it while fresh. |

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
| R28 | `src/NzbDrone.Core/MediaFiles/MediaFileDeletionService.cs` (`DeleteSeriesHardLinks`) | Seen in logs: deleting a site with "delete underlying file" on publishes an event per file after the site is gone. Every handler that loads the site throws: 385 files caused about 4,300 errors over 3.5 minutes. No database rows were left behind. | Skip the per-file events when the whole site is deleted |
| R18 | `src/NzbDrone.Core/Queue/QueueService.cs` (`Handle`) | Publishes `QueueUpdatedEvent` on every refresh | Publish only when the queue changed |

---

## Simplifications

| ID | Files | Duplication | Suggestion |
|----|-------|-------------|------------|
| S1 | `frontend/src/Store/Actions/javSeriesIndexActions.js` (341 lines), `seriesIndexActions.js` | Same file apart from section names and the newer card size code | One factory that takes the section name |
| S2 | `src/NzbDrone.Core/IndexerSearch/SearchProgressService.cs`, `src/NzbDrone.Core/SiteRip/SiteRipMatchProgressService.cs` | Same cache, guards and start/complete/fail/get logic | Shared generic base class |
| S3 | `frontend/src/Store/Actions/releaseActions.js`, `siteRipActions.js` | Same search progress polling code | Shared polling helper |
