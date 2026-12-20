# Recommendations

**Last updated:** 2026-12-19
**Scope:** Open items only. R numbers are stable and not reused, so gaps are finished or dropped items.

Each item says how it was confirmed: **tested** (reproduced or measured) or **code review** (read, not profiled).

---

The next free number is R38.

## P2: Incremental

### R37. Small frontend bugs found during the TypeScript conversion

Confirmed by code review only. File paths are relative to `frontend/src/`.

| File | Problem |
|------|---------|
| `Store/Actions/appActions.ts` | The server ping reads `isRestarting` and `isConnected` from the root state instead of `state.app`, so a pending ping is sent even when the connection is already back |
| `Store/Actions/calendarActions.ts` | `searchMissing` expects the command from `executeCommandHelper`, which does not return it, so `searchMissingCommandId` is never set |
| `Calendar/CalendarPageConnector.ts` | Checks `details.episode`, but queue details are typed with `episodeId`. Scenes that are downloading may count as missing |
| `Calendar/Day/DayOfWeek.tsx` | Calls `getRelativeDate` with three arguments instead of one object, so the forecast view has no column dates |
| `Calendar/Day/DaysOfWeek.tsx` | `view !== AGENDA \|\| view !== MONTH` is always true |
| `Store/Actions/queueActions.ts`, `commandActions.ts` | Put a thunk into `batchActions`, which only takes plain actions, so the queue reload and the command cleanup do not run |
| `Store/Actions/systemActions.ts` | A restore without an ID or file still sends a request without options |
| `Components/Filter/CustomFilters/CustomFiltersModalContent.tsx` | Wrong use of `sortByProp`, so custom filters are not sorted |
| `Settings/ImportLists/ImportListExclusions/ImportListExclusions.tsx` | The sort action expects `{ sortKey }` but gets a string, so sorting does not work |
| `Settings/ImportLists/ImportListSettings.tsx` | The save button is always disabled: nothing sets `hasPendingChanges` or `_listOptions`. Hide it with `showSave={false}` |
| `Settings/Quality/Quality.tsx` | Reads `isResettingQualityDefinitions` from the state instead of the props, so the reset button never shows progress |
| `System/Backup/RestoreBackupModalContent.tsx` | `kinds` instead of `kind`, so a failed step is not red |
| `Components/Page/ErrorPage.tsx` | A system status error is shown with the wrong error object |
| `AddSeries/ImportSeries/Import/SelectSeries/ImportSeriesSelectSeries.tsx` | Passes a `ref` to `Link`, which does not accept one, so the popup has no element to attach to |
| `Components/Form/TagInput.tsx` | `renderTags` does not exist in Material UI 9, so the custom tags are not used |
| `Components/Icon.tsx` | Ignores `style`, which the calendar events, the agenda and the legend used for spacing |

