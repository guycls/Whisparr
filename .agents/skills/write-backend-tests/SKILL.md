---
name: write-backend-tests
description: Write or repair NUnit tests for the Whisparr backend. Use when adding tests, or when a test fails and it is unclear whether the code or the test is wrong.
---

# Write backend tests

Tests use NUnit, Moq through `Mocker`, FluentAssertions and NBuilder.

## Pick a base class

| Base class | Use for |
|------------|---------|
| `CoreTest<TSubject>` | Services. `Subject` is the class under test and its dependencies are mocked. |
| `DbTest<TSubject, TModel>` | Repositories and SQL. Runs against a migrated database, available as `Db`. |

Name fixtures `<Class>Fixture` and tests `should_<behavior>_when_<condition>`.

## Helpers

- `Mocker.GetMock<T>()` sets up or verifies a dependency.
- `VerifyEventPublished<TEvent>()` checks events.
- `@"C:\path".AsOsAgnostic()` keeps paths valid on every platform.
- `ExceptionVerification.ExpectedWarns(n)` and `ExpectedErrors(n)` declare expected log entries. Unexpected ones fail the test.

## Common mistakes in test data

- **NBuilder fills every property.** An episode gets an `EpisodeFileId`, so it counts as downloaded. A series gets a `StudioSearchPrefix`. Reset every property the code branches on.
- **Unique columns.** Two series built the same way share a `TvdbId`, and the second insert fails.
- **Mocks have no side effects.** If a mocked service normally updates an object, assert that it was called and test the update in that service's own fixture.
- **Mock the method the code calls.** A setup for a similar method leaves the real call returning null or an empty result.
- **Missing return values.** A mocked method that returns a class returns null unless you set it up.
- **Sort order.** Check where punctuation sorts before you expect a position. `[` comes before letters.

## When a test fails

1. Read what the code does and who depends on it, and check the history of both the code and the test.
2. Decide which one is wrong. Do not change an expectation only to make the test pass.
3. If the code is wrong, check whether the same logic exists elsewhere, such as in the frontend.
4. Say in your report which failures were real bugs and which were test mistakes.
