# 5. Practice

*Time: about 2 hours.*

Each exercise has a matched solution in chapter 06. Run `npm test` first, then make the exercise change in a temporary branch or copy. The test fixtures use the real `WorkspaceSnapshot` shape and `structuredClone`; do not replace them with a fictional repository API.

## Exercise 1: role projection

Create recruiter and interviewer `User` values. Call `buildDecisionsPageData` with the same cloned snapshot. Assert the recruiter JSON contains a known band and interviewer JSON does not. Also assert the restricted decision objects have no `compensationBand` key.

## Exercise 2: chronological activity

Set two activity timestamps to `2026-01-02T10:00:00.000Z` and `2026-12-02T10:00:00.000Z`. Run the dashboard builder and compare the indexes of their IDs. Add `not-a-date` and assert the corresponding `when` is `Unknown date` and appears after valid events.

## Exercise 3: offset and tie policy

Give two interviews timestamps `2026-04-01T12:00:00.000Z` and `2026-04-01T08:00:00-05:00`. They represent different instants; assert the UTC value is earlier or later according to `Date.parse`, regardless of the formatted labels. Then give two events the same timestamp and assert their IDs determine a stable order.

## Exercise 4: active-only jobs

Find a job’s related records. Set one status to `active` and one to `rejected`. Assert `activeApplications` equals the active subset and that `openStages` contains no stage contributed only by the rejected record.

Then do the harder half. Set one to `paused` and predict, **before running**, whether it is counted. Decide for yourself whether it should be, and write two sentences you could send to a product owner: what the number means today, and what question they need to answer. Compare your answer with the shipped policy test `excludes paused applications from the active pipeline count` and with the discussion in `02-CONCEPTS.md`. This exercise is about noticing that a filter is a product decision wearing the clothes of a bug fix.

## Exercise 5: empty state

Pass an empty `WorkspaceSnapshot` to `buildJobsPageData`. Assert `summary` values are zero, `jobRows` is empty, and `highlightedJob` is null. Read `JobsScreen` and identify the branch that prevents `.title` from being read on null.

## Exercise 6: immutability

Take independent `structuredClone` copies of the snapshot and raw dataset. Run all four builders. Assert both sources still equal their copies. Temporarily change a builder to sort `snapshot.applicationRecords` directly and watch this test fail.

## Exercise 7: future stage command (proposed)

Design a command `changeApplicationStage(actorId, applicationId, expectedVersion, nextStage)`. Specify actor membership, current-version equality, and a legal transition table. On success persist the new stage and an activity event together. On any failure require no stage or activity mutation. This is a design exercise; the current project is seeded and read-only, so do not claim it is implemented.

## Exercise 8: route boundary

Inspect `src/app/api/workspace/route.ts`. Explain why a GET route returning a projection does not create a CRUD write path. Compare its response to a Server Component calling a builder directly.

## Exercise 9: formatter contract

Call `formatDateTime("not-a-date")` and `formatDate("not-a-date")`. Assert both return `Unknown date`. Explain why a production write endpoint might reject the same input even though the display layer has a fallback.
