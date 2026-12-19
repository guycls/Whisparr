---
name: change-api-endpoint
description: Add, change or remove a Whisparr v3 REST endpoint or background command, including its resource, OpenAPI entry and frontend callers. Use for any change under src/Whisparr.Api.V3 or to a Command class.
---

# Change an API endpoint

## Where things are

- Controllers are in `src/Whisparr.Api.V3/<Feature>/` and carry `[V3ApiController]`. The route is the controller name without `Controller`, in lowercase, unless the attribute sets one.
- `<Name>Resource.cs` holds the API model and its `ToResource` and `ToModel` mappers.
- Commands derive from `Command` and are handled by `IExecute<TCommand>`. Clients start one by posting its name, without the `Command` suffix, to `/api/v3/command`.
- `src/Whisparr.Api.V3/openapi.json` describes the API and is tracked in git.

## Add or change

1. Check what the frontend sends and expects in `frontend/src/Store/Actions/`.
2. Page lists that can grow, as the existing `/paged` endpoints do. Pass the allowed sort keys.
3. Load data in batches. One query per row is the usual cause of slow endpoints.
4. Validate input with the controller's `SharedValidator`, `PostValidator` or `PutValidator`.
5. Update `openapi.json` and `plans/resources/api-catalog.md`.

## Remove

1. Search the frontend for the route. Check each HTTP method separately, because `POST` and `DELETE` can still be used after `GET` is not.
2. Search the backend and the integration tests for the route and the command name.
3. Outside callers cannot be found by searching. Ask before removing a public endpoint, and name each one in the question.
4. Delete the action, then any resource, mapper or service method that nothing else uses.
5. Remove the paths and any orphaned schemas from `openapi.json`, and check that it still parses and that nothing else changed.
6. Remove it from `plans/resources/api-catalog.md`, or from `queue-task-catalog.md` for a command.
