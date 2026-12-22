---
name: verify-changes
description: Build, test, type check and lint Whisparr changes. Use before reporting a change as done or committing it, and when a build or test run fails for unclear reasons.
---

# Verify changes

Run the checks for the parts you touched, and report what you ran, what failed and what you skipped.

## Backend

```
dotnet build src/Whisparr.sln -c Release
dotnet test src/NzbDrone.Core.Test/Whisparr.Core.Test.csproj --no-build -c Release --filter "TestCategory!=ManualTest&TestCategory!=IntegrationTest&TestCategory!=AutomationTest&FullyQualifiedName!~SkyHook"
```

- The SkyHook tests call a live service, so the filter leaves them out.
- The core tests should have no failures. If one fails, run it without your change before calling it an existing failure.
- While iterating, run one fixture with `--filter "FullyQualifiedName~QueueServiceFixture"`.
- Run the other unit test projects when you touch their code: `Api`, `Common`, `Host`, `Libraries`, `Update`, plus `Mono` or `Windows` on the matching platform.
- The container test in `src/NzbDrone.Host.Test/` catches dependency injection mistakes. Run it after adding, removing or rewiring services.
- `test.sh` runs the test assemblies the way CI does.

**"You must install or update .NET to run this application":** the projects target .NET 10. Install the .NET 10 SDK, or set the environment variable `DOTNET_ROLL_FORWARD=Major` for the test run if only a newer runtime is installed.

**Build output** goes to `_output`, `_temp` and `_tests` in the repository root, which git ignores. Use a copy of the repository for trial builds you want to throw away.

**Faster trial builds:** add `-p:EnableAnalyzers=false -p:TreatWarningsAsErrors=false`. Finish with a normal build, because style warnings fail it.

## Frontend

```
yarn typecheck
yarn lint
yarn build --env production
```

- `yarn lint` reports many existing problems. Compare only the files you changed, and do not add new ones.
- There is no test runner. To check a pure function, compile it and run it with Node on a list of inputs and expected results.
- After changing `package.json`, run `yarn install` so `yarn.lock` matches, then build with the fresh install. An old `node_modules` folder hides missing packages.

## Prove that a fix works

1. Reproduce the bug in a test and see it fail.
2. Fix it and see the test pass.
3. For a test written after the fix, undo the fix briefly to confirm the test catches it.

Use a real database test for SQL. A test that only checks the SQL text can pass while the query never matches a row.
