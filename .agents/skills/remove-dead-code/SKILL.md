---
name: remove-dead-code
description: Find unused files, members, packages and endpoints in Whisparr, and prove they are unused before deleting them. Use for cleanup work or when asked whether code is still needed.
---

# Remove dead code

A missing text match is only a lead. Delete code after a build without it succeeds.

## Find candidates

**Frontend files:** follow imports from `frontend/src/index.ts`, resolving `.ts`, then `.tsx`, then `.js`. Compare the result with the modules in a production build, which webpack lists with `--json`. If a `.js` file has a TypeScript twin, the `.js` file is the dead one.

**Backend types and members:** scan the compiled assemblies for references, then search the source for each candidate.

**npm packages:** search the source, the webpack and Babel configuration, and the type declarations. A package can also be required by another package.

## Rule out hidden use

- Services, event handlers, command handlers and providers are found by convention or reflection.
- Command names, setting names and JSON properties are used as strings.
- Constants are copied into the code that uses them, so a compiled reference disappears.
- A file can hold other types than its name suggests. `LongPathSupport.cs` and `IpValidation.cs` look unused, but the build needs them.
- Code that only tests use can go together with those tests.

## Prove it

1. Delete the candidates in a copy of the repository.
2. Build the whole solution, including the platform-specific projects, and run the type check and production UI build.
3. Run the unit tests and compare with a run before the deletion.
4. Put back anything that breaks, and note why it is needed.

## Finish

- Ask before removing public endpoints, settings or anything else a user can see.
- Remove what only the deleted code used: helpers, translation keys, packages.
- Commit deletions apart from behavior changes.
- Update `plans/resources/dead-code.md`.
