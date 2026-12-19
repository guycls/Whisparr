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
| R25 | `frontend/src/App/AppRoutes.tsx` | No route is lazy-loaded, so every page is downloaded on first load | `React.lazy` per route, starting with Settings |
| R33 | `frontend/src/Utilities/Series/monitorOptions.ts`, `frontend/src/Series/Index/Select/Edit/EditSeriesModalContent.tsx`, `createSeriesIndexState.ts`, `SeriesIndexRow.tsx` | Tested: the monitor options `recent`, `pilot`, `monitorSpecials` and `unmonitorSpecials` are not in `MonitorTypes`, so adding a site with one fails with a 400. They show a raw key. The season folder setting in the site editor and its table column have had no backend field since migration 002 | Remove them once Q5 is answered |
| R34 | `frontend/src/Components/Label.tsx` | Code review: `Label` accepts a `title` but does not pass it on since the Material UI migration, so tooltips such as the site status description never show | Pass `title` to the `Chip` |
| R10 | `src/NzbDrone.Core/Download/TrackedDownloads/DownloadMonitoringService.cs` (`Refresh`) | Download clients are polled one after another | Poll in parallel with a timeout per client |
| R11 | `DownloadMonitoringService.cs`, `TrackedDownloadService.cs` (`TrackDownload`) | Active downloads repeat all history and database work when nothing changed | Compare with the cached item and skip |
| R12 | `src/NzbDrone.Core/ImportLists/ImportListSyncService.cs` (`ProcessListItems`) | Linear lookups per item; loads a whole series to monitor one episode | `HashSet`/`Dictionary`; query the single episode |
| R14 | `src/Whisparr.Api.V3/MediaCovers/MediaCoverController.cs` | Disk checks per image and no cache headers set here | `Cache-Control` plus `Last-Modified` from the file |
| R16 | `src/NzbDrone.Core/Indexers/RssSyncService.cs:70` | Blocks a command worker thread on async work | Async handler, if the command framework allows it |
| R18 | `src/NzbDrone.Core/Queue/QueueService.cs` (`Handle`) | Publishes `QueueUpdatedEvent` on every refresh | Publish only when the queue changed |
