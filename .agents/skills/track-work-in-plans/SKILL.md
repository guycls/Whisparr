---
name: track-work-in-plans
description: Record, update and close work items in the Whisparr plans folder. Use when asked to track or plan work, after finishing a planned item, and when an audit or task turns up new issues.
---

# Track work in plans

`plans/backend-performance-audit.plan.md` is the backlog for the backend and the frontend. The files in `plans/resources/` hold the detail.

| File | Contents |
|------|----------|
| `recommendations.md` | Problem, files and fix for each item |
| `dead-code.md` | What can be deleted, and how that was checked |
| `api-catalog.md` | Endpoints |
| `queue-task-catalog.md` | Scheduled tasks, commands and event handlers |
| `architecture-overview.md` | Layers and conventions |

## Add an item

1. Give it the next free number: `R` for fixes and improvements, `S` for simplifications. Never reuse a number, and check the git history for dropped ones.
2. Add a `todos` entry with a unique `id`, a priority and the number.
3. Describe it in `recommendations.md`, and say whether it was **tested** (reproduced or measured) or found by **code review**.
4. If it needs a decision, add a question to the open questions and refer to it from the item.

Use measured numbers, and label estimates as estimates.

## Close an item

The plan lists open work only.

1. Delete the item from the `todos`, the suggested order and the resource files.
2. Remove answered questions. Record the decision and its reason if it will matter later.
3. Correct catalog lines that the change made outdated.
4. Add a row to the session log.
5. Search `plans/` for the item's number to find leftovers.
