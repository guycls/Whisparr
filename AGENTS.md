# Agent guide

Whisparr v2 fork, derived from Sonarr. The backend is C# on .NET 6, the frontend is React, Redux and Material UI, and the database is SQLite or PostgreSQL. The [README](README.md) lists what this fork adds.

## Working rules

- Commit directly on `v2`. Do not create branches.
- Commit or push only when asked. CI does not run on its own, so run the checks locally first.
- Stage files by explicit path, never with `git add .`. Leave out untracked files you did not create, personal deploy scripts in `scripts/` in particular.
- Use one commit per topic, with a short lowercase subject that says what changed.
- Ask before removing something a user or external tool may rely on: an API endpoint, a setting, or a notification.
- When a task turns up an unrelated bug, report it or add it to the plan instead of fixing it silently.

## Layout

| Path | Contents |
|------|----------|
| `src/NzbDrone.Core/` | Business logic, database, providers, migrations |
| `src/Whisparr.Api.V3/` | REST controllers, resources, `openapi.json` |
| `src/Whisparr.Http/` | REST base classes and authentication |
| `src/NzbDrone.Common/` | Disk, HTTP, cache and other utilities |
| `src/NzbDrone.Host/` | Startup and middleware |
| `src/NzbDrone.*.Test/` | NUnit tests, one project per backend project |
| `frontend/src/` | UI, grouped by feature; Redux is in `Store/` |
| `plans/` | Open work and reference notes |

Folders keep the `NzbDrone` name from upstream, but the projects and assemblies inside them are called `Whisparr.*`.

[plans/resources/architecture-overview.md](plans/resources/architecture-overview.md) covers routing, commands and realtime updates. The API and the background tasks are listed next to it.

## Commands

Run these from the repository root.

| Task | Command |
|------|---------|
| Install frontend packages | `yarn install --frozen-lockfile` |
| Type check | `yarn typecheck` |
| Lint | `yarn lint` |
| Build the UI | `yarn build --env production` |
| Build the backend | `dotnet build src/Whisparr.sln -c Release` |

See the [verify-changes](.agents/skills/verify-changes/SKILL.md) skill for test commands and known quirks.

## Backend conventions

- Services talk through events. Implement `IHandle<TEvent>` to handle one before the publisher continues, or `IHandleAsync<TEvent>` to handle it in the background. Handler exceptions are logged and do not reach the publisher.
- Background work is a `Command` with an `IExecute<TCommand>` handler, run by a small pool of worker threads. Avoid blocking one on slow network calls.
- Classes are registered for injection by convention, so a class without a direct reference can still be in use.
- Schema changes need a new migration, numbered one above the highest in `src/NzbDrone.Core/Datastore/Migration/`. Never edit a migration that has shipped.
- SQL must work on both SQLite and PostgreSQL.
- Warnings fail the build, style rules included.

## Frontend conventions

- Everything in `frontend/src` is TypeScript. Only the ESLint, Babel and webpack configuration is JavaScript.
- Prefer a specific type. `AnyObject`, `AnyFunction` and `AnyValue` from `typings/dynamic` are for data whose shape is only known at runtime.
- User-facing text goes through `translate()`, with its key in `src/NzbDrone.Core/Localization/Core/en.json`.
- There is no frontend test runner.

## Easy to get wrong

- **Episodes are scenes, series are studios.** The code keeps the Sonarr names.
- **Stored quality is only an ID.** `EpisodeFiles.Quality` holds JSON such as `"quality": 3,`, without a resolution or source. In SQL, match `'%_quality_: {id},%'`, with IDs taken from `Quality.All`.
- **A SiteRIP is one torrent with many scenes,** sometimes hundreds. Load its data once per download. A query or qBittorrent call per scene does not scale.
- **`TrackedDownload.RemoteEpisode` can be null** or belong to another series than the one imported to. For a SiteRIP, its episode list can be shorter than what was imported.
- **Scene title cleaning exists twice:** `EpisodeSearchQueryBuilder.cs` and `frontend/src/InteractiveSearch/cleanSceneTitleForSearch.ts`. Change both. Titles can end in words that look like file extensions, such as "TS" or "Farm".
- **Notifications have length limits.** Summarize long scene lists.

## Skills

Step-by-step guides are in `.agents/skills/`:

| Skill | Use it to |
|-------|-----------|
| [verify-changes](.agents/skills/verify-changes/SKILL.md) | Build, test and lint a change |
| [write-backend-tests](.agents/skills/write-backend-tests/SKILL.md) | Write or repair NUnit tests |
| [remove-dead-code](.agents/skills/remove-dead-code/SKILL.md) | Find unused code and prove it can go |
| [change-api-endpoint](.agents/skills/change-api-endpoint/SKILL.md) | Add, change or remove an endpoint or command |
| [track-work-in-plans](.agents/skills/track-work-in-plans/SKILL.md) | Keep `plans/` up to date |
