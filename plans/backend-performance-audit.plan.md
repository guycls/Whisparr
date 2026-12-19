---
name: Performance and cleanup backlog
overview: Open bugs, performance work, dead code and simplifications for the Whisparr backend and frontend. Completed items are removed; see git history for them.
todos:
  - id: p1-bundle-size
    content: "P1 FE: Drop moment locales and the prebuilt SignalR bundle (R22)"
    status: pending
  - id: p1-rss-cache
    content: "P1: Share RSS/decision snapshot between RssSyncService and GET /release with no params (R5)"
    status: pending
  - id: p1-stash-import-lookup
    content: "P1: Stop reloading every studio episode per scene in Stash full import (R23)"
    status: pending
  - id: p2-series-details-fetch
    content: "P2 FE: Remove the redundant first-page fetch on series details (R24)"
    status: pending
  - id: p2-route-splitting
    content: "P2 FE: Lazy-load routes (R25)"
    status: pending
  - id: p2-download-parallel
    content: "P2: Parallelize download client polling in DownloadMonitoringService (R10)"
    status: pending
  - id: p2-download-skip-unchanged
    content: "P2: Skip tracking work for unchanged downloads (R11)"
    status: pending
  - id: p2-importlist-hashset
    content: "P2: Use HashSet/Dictionary in ImportListSyncService checks (R12)"
    status: pending
  - id: p2-mediacover
    content: "P2: MediaCoverProxy cache sweep and Cache-Control headers (R13, R14)"
    status: pending
  - id: p2-episode-sort-index
    content: "P2: Index (SeriesId, AirDateUtc) for the default episode sort (R15)"
    status: pending
  - id: p2-rss-async
    content: "P2: Make RssSyncService async (R16)"
    status: pending
  - id: p2-queue-diff
    content: "P2: Publish QueueUpdatedEvent only when the queue changed (R18)"
    status: pending
  - id: dead-siterip-sync-match
    content: "Dead code: Remove the unused SiteRip torrent/files and match path, FE and BE (R17)"
    status: pending
  - id: dead-members
    content: "Dead code: Remove unused methods, fields and store actions"
    status: pending
  - id: dead-npm-packages
    content: "Dead code FE: Uninstall unused npm packages and the CSS toolchain (not yet tested)"
    status: pending
  - id: simplify-jav-index-store
    content: "Simplify FE: One factory for seriesIndexActions and javSeriesIndexActions (S1)"
    status: pending
  - id: simplify-progress-tracking
    content: "Simplify: Share progress service (BE) and progress polling (FE) between search and SiteRip (S2, S3)"
    status: pending
isProject: true
---

# Performance and Cleanup Backlog

**Created:** 2026-08-05
**Last updated:** 2026-12-19
**Code baseline:** `b420327c3` plus the 2026-12-19 changes in the session log
**Scope:** Backend (`src/`) and frontend (`frontend/`)

This file lists open work only. When an item is finished, delete it here and in the resource files; git history keeps the record.

## Resource files

| Resource | Contents |
|----------|----------|
| [recommendations.md](resources/recommendations.md) | Detail for each R and S item: files, problem, fix |
| [dead-code.md](resources/dead-code.md) | What can be deleted, and how it was verified |
| [api-catalog.md](resources/api-catalog.md) | API endpoints with usage estimates |
| [queue-task-catalog.md](resources/queue-task-catalog.md) | Scheduled tasks, commands, event handlers |
| [architecture-overview.md](resources/architecture-overview.md) | Backend layers and conventions |

---

## Suggested order

1. **Bundle size and Stash import:** R22, R23.
2. **Remaining dead code and simplifications.**
3. **P2 items.** These come from reading the code; profile before spending much time on them.

---

## Decisions

| ID | Decision | Reason | Date |
|----|----------|--------|------|
| D2 | Remove deprecated `LanguageProfile` and `CheckForFinishedDownload` APIs, the unpaged `GET /importlistexclusion`, frontend Sentry and the frontend test files; make OnImportComplete work | Decided by the maintainer | 2026-12-19 |
| D5 | Drop "narrow HealthCheckService event subscription" (was R8) | The handler already exits after a dictionary lookup for unrelated events | 2026-12-19 |
| D6 | Drop "index quality columns" (was R9) | The filter now matches quality IDs with `LIKE`, which a plain index does not help | 2026-12-19 |

---

## Open questions

| ID | Question | Blocks |
|----|----------|--------|
| Q3 | What library size should performance be tested against? | P2 priorities |
| Q4 | Is a profiler (dotTrace, MiniProfiler) available in dev? | P2 priorities |

---

## Session log

| Date | Work |
|------|------|
| 2026-12-19 | Audited backend and frontend for bugs, performance, dead code and duplication. Removed completed items from the plan. |
| 2026-12-19 | Fixed the quality filter (R19), batched SiteRip queue data (R6) and made OnImportComplete send (R20). Removed frontend Sentry, the deprecated APIs in D2, the 5 frontend test files and 46 unused files. |
| 2026-12-19 | Fixed the last 7 failing Core tests (R21); one was a real bug, titles ending in a quality plus punctuation were not cleaned. Removed the unpaged `GET /importlistexclusion`. |
| 2026-12-19 | Scene title cleaner no longer cuts letters off ordinary titles (R26). |
