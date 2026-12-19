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

## 2. Unread fields kept on purpose

- `ProviderStatusServiceBase._logger`, `WebhookBase._localizationService`, `IndexerBase._parsingService`, `ImportListBase._configService` and `_parsingService`: these are in base classes, so removing them changes the constructor of every provider for little gain.
- `Parser.SpecialEpisodeWordRegex`: a comment says it was disabled deliberately.

**Keep these npm packages:** `@emotion/*` (needed by Material UI), `react-router`, `react-async-script` and `react-dnd-touch-backend` (used by other packages).

---

## 3. Small cleanups

- Commented-out thread pool debug block in `src/NzbDrone.Core/Messaging/Events/EventAggregator.cs`
- Fallback for missing resized images, marked TODO, in `src/Whisparr.Api.V3/MediaCovers/MediaCoverController.cs`
- 297 of 1,887 keys in `en.json` have no text match in the code. Many are notification and download client labels that may be wired up by upstream later, so this is low priority.
