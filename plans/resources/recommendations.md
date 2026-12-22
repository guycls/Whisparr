# Recommendations

**Last updated:** 2026-12-22
**Scope:** Open items only. R numbers are stable and not reused, so gaps are finished or dropped items.

Each item says how it was confirmed: **tested** (reproduced or measured) or **code review** (read, not profiled).

---

## R38: `yarn lint` fails on the committed frontend

**Found by:** tested, 2026-12-22. The count is the same before and after the upstream sync UI work, so it predates it.

`yarn lint` reports 498 problems (492 errors). 462 are `prettier/prettier`, mostly line endings: the checkout uses `core.autocrlf=true` and `.gitattributes` sets `* text=auto`, while some files mix endings. The rest are rule errors, for example `react/jsx-key` in `Settings/Profiles/Release/ReleaseProfile.tsx` and `Settings/Profiles/Quality/QualityProfile.tsx`, `no-nested-ternary` and `import/newline-after-import`.

**Fix:** decide on one line ending for `frontend/` (for example `*.ts* text eol=lf` in `.gitattributes`), run `yarn lint-fix`, then fix the remaining rule errors by hand.

## R39: Quality profile modal stays tall after Edit Sizes

**Found by:** code review, 2026-12-22.

`EditQualityProfileModalContent.tsx` only lets the measured header, body and footer heights grow. After the size editor opens and closes, the modal keeps the taller height. Upstream fixed this by keeping one body height per mode.

**Fix:** store the body height per mode (default, groups, sizes) and accept smaller measurements.

## R40: Upstream settings without UI

**Found by:** code review, 2026-12-22.

The API accepts these settings, but the fork UI does not show them:

- `trustCgnatIpAddresses` (host config). Upstream has no UI for it either.
- `downloadClientWorkingFolders` (download client config).

**Fix:** add them where they belong (Security and Download Clients), or leave them as config-file-only settings and note that.

## R41: Flaky disk test in parallel runs

**Found by:** tested, 2026-12-22.

`MoveFolder_should_rename_caseinsensitive_folder` in `Whisparr.Common.Test` failed once in a full parallel run and passed 3 of 3 times on its own. `Should_be_able_to_start_python` also fails locally, before and after the sync, because of the environment.

**Fix:** find the shared state (probably a temp folder name) and give the test its own folder.

The next free number is R42.
