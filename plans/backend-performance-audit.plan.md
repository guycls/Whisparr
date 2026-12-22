---
name: Performance and cleanup backlog
overview: Open bugs, performance work, dead code and simplifications for the Whisparr backend and frontend. Completed items are removed; see git history for them.
todos:
  - id: frontend-lint
    content: "P2 FE: Make yarn lint pass on the committed frontend (R38)"
    status: pending
  - id: quality-modal-height
    content: "P3 FE: Shrink the quality profile modal after leaving Edit Sizes (R39)"
    status: pending
  - id: settings-without-ui
    content: "P3 FE: Add UI for trustCgnatIpAddresses and downloadClientWorkingFolders, or document them (R40)"
    status: pending
  - id: flaky-disk-test
    content: "P3: Fix the flaky MoveFolder case-insensitive rename test (R41)"
    status: pending
isProject: true
---

# Performance and Cleanup Backlog

**Created:** 2026-08-05
**Last updated:** 2026-12-22
**Code baseline:** upstream sync merge `de6abc3f0` plus the 2026-12-22 UI ports in the session log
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

1. R38, since CI is manual and lint is part of the local checks.
2. R39, R40 and R41 are small and independent.

Measure first when adding performance items: the `Commands` table of a real database holds the start and end time of every background task.

---

## Decisions

| ID | Decision | Reason | Date |
|----|----------|--------|------|
| D2 | Remove deprecated `LanguageProfile` and `CheckForFinishedDownload` APIs, the unpaged `GET /importlistexclusion`, frontend Sentry and the frontend test files; make OnImportComplete work | Decided by the maintainer | 2026-12-19 |
| D5 | Drop "narrow HealthCheckService event subscription" (was R8) | The handler already exits after a dictionary lookup for unrelated events | 2026-12-19 |
| D6 | Drop "index quality columns" (was R9) | The filter now matches quality IDs with `LIKE`, which a plain index does not help | 2026-12-19 |
| D7 | Test performance against about 60 sites and 190,000 scenes, with one site of 130,000 scenes (was Q3) | Size of a real library | 2026-12-19 |
| D8 | Keep the per-file delete events when a whole site is deleted (from R28) | A connection such as Stash can listen for file deletions without listening for site deletions | 2026-12-19 |
| D9 | Remove the monitor options `recent`, `pilot`, `monitorSpecials` and `unmonitorSpecials` and the season folder setting (from R33) | Decided by the maintainer; none of them ever worked | 2026-12-19 |
| D10 | Drop parallel download client polling (R10) and skipping unchanged downloads (R11) | Measured on a real setup with two clients: a refresh takes 0.3 to 0.4 s once a minute. Skipping could show outdated states, because the result depends on history, SiteRip files and scenes as well as on the download | 2026-12-19 |
| D11 | Drop cache headers for media covers (R14) | `CacheHeaderMiddleware` already sets a lifetime of one year, and the image URL changes with the file | 2026-12-19 |
| D12 | Drop the async RSS sync (R16) | The sync took 0.2 s, and the command framework has no async handlers | 2026-12-19 |
| D13 | Sync with official Whisparr `v2` by merging, keep the fork's frontend and port only the UI that new APIs need | Decided by the maintainer; the two frontend rewrites conflict in about 640 files | 2026-12-22 |
| D14 | Accept upstream's removal of Basic authentication | Decided by the maintainer; Forms and OIDC remain | 2026-12-22 |
| D15 | In individual scene search mode, skip scenes that have a file when the profile does not allow upgrades | Extends upstream's rule for the other search modes to the fork's mode, so a search does not grab what can never be imported | 2026-12-22 |

---

## Session log

| Date | Work |
|------|------|
| 2026-12-19 | Audited backend and frontend for bugs, performance, dead code and duplication. Removed completed items from the plan. |
| 2026-12-19 | Fixed the quality filter (R19), batched SiteRip queue data (R6) and made OnImportComplete send (R20). Removed frontend Sentry, the deprecated APIs in D2, the 5 frontend test files and 46 unused files. |
| 2026-12-19 | Fixed the last 7 failing Core tests (R21); one was a real bug, titles ending in a quality plus punctuation were not cleaned. Removed the unpaged `GET /importlistexclusion`. |
| 2026-12-19 | Scene title cleaner no longer cuts letters off ordinary titles (R26). |
| 2026-12-19 | Frontend scripts went from 789 KB to 673 KB gzipped (R22). Stash import looks scenes up one by one and refreshes a studio at most once per run (R23). Removed the unused members and fields, 26 npm packages, the CSS toolchain and the frontend half of R17. Found R27 and R28. |
| 2026-12-19 | A health check that throws no longer discards the results of the others, and an unreachable time service is ignored (R27). Removed `GET /siterip/torrent/files` and `POST /siterip/match` (R17), as decided by the maintainer. |
| 2026-12-22 | Merged official Whisparr `v2` 2.3.0 (`e62430650`): .NET 10, typed rejections, OIDC, sizes per quality profile, release profile exclusions and air date filter. Upstream migrations renumbered to 224 to 229. Ported the UI for quality sizes, OIDC and the new host and security settings, release profile fields, Docker menu items, key value list fields and two media management settings. Core tests: 4189 passed, 0 failed. Found R38 to R41. |
| 2026-12-19 | Shared the site and JAV list state (S1), the progress services (S2) and the search progress polling (S3). Deleting a site no longer logs errors for each file (R28). Added an index for the default scene sort (R15): on a generated database with a site of 129,000 scenes, the first page went from 224 ms to 0.3 ms and page 600 from 7.6 s to 0.3 s. Loading the full scene order went from 0.24 s to 0.57 s. |
| 2026-12-19 | The site page no longer loads an extra first page, which also made it load the scene order twice (R24). SiteRip matching loads its own scenes, 5,000 at a time and without the filters of the scene list, and its scene picker shows at most 200 rows (R29): a generated site of 128,840 scenes took 26 requests and 9 s instead of about 5,150 requests. Registering image URLs no longer scans the whole cache each time (R13): all scenes of that site with images took 2.8 s, and had not finished after 300 s before. Found R30. |
| 2026-12-19 | Clickable table rows and cells are real table rows and cells again instead of buttons, so they line up with their columns (R30). Checked in the SiteRip matching window, the log table and manual import. Found R31. |
| 2026-12-19 | The recent folder list has column headers, and SiteRip matching says "Select a scene" instead of showing the raw key (R31). Found R32. |
| 2026-12-19 | Fixed the labels that showed a raw key (R32): most had a text under another key, the others were added. Kometa image settings have readable labels, and the major update dialog links to whisparr.com. Four keys belong to options that do not work, see R33. Found R34. |
| 2026-12-19 | Removed the four monitor options and the season folder setting and column, which the backend never supported (R33). Label tooltips show again (R34). Found R35: the fix for R24 covers only the default sort. |
| 2026-12-19 | The site page loads the scene order once with any saved sort (R35). Checked in the browser for a saved sort, a saved runtime filter, a sort change and switching sites. |
| 2026-12-19 | `GET /release` without parameters reuses releases fetched in the last 10 minutes (R5). Import lists use lookups and load one scene instead of a whole site (R12). The queue only notifies browsers when it changed (R18). Pages other than the site list and site page are downloaded when first opened, which takes the first load from 675 KB to 553 KB gzipped (R25). Dropped R10, R11, R14 and R16, see the decisions. |
| 2026-12-19 | A site refresh no longer gives a scene the file of another scene released on the same day (R36). Matching uses lookups: 128,840 scenes took 0.3 s instead of 1 to 87 s, depending on their order. |
| 2026-12-19 | Converted all 622 JavaScript files in `frontend/src` to TypeScript and removed `prop-types`. Behavior was kept as it was: the compiled output was compared file by file, and every page was rendered next to the old UI. Found R37. |
| 2026-12-19 | Fixed the frontend bugs found during the conversion (R37), each checked in the browser against the build before it, or by code review for the ones that cannot be seen. Two turned out to work already: import list exclusions did sort, and custom filters were sorted by the filter menu. Finished commands are now removed from the list after 5 minutes, while running ones stay. |
