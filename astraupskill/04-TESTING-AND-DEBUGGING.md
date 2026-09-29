# 4. Testing and debugging

*Time: about 50 minutes.*

The test file uses Vitest and the actual builder exports. It does not mock `React.cache`, because the repository behavior is part of the contract. `snapshotClone()` calls `getWorkspaceSnapshot()` and applies `structuredClone`; this gives each test an independent object while retaining the real relation shape. Users are explicit fixtures: a recruiter should receive compensation and an interviewer should not.

The compensation test checks two things: serialized output does not contain `$165k-$180k`, and every restricted decision lacks the key. The first catches nested leakage; the second catches a type-level shape regression. Use `JSON.stringify` rather than only looking at the rendered screen because serialization is the security boundary.

The timestamp test changes two activity values to January and December of the same year, adds an invalid timestamp, and runs the dashboard builder:

```ts
// src/features/shared/server/page-data.test.ts:41-58
const [first, second] = snapshot.applicationRecords.flatMap((record) => record.activity);
first.createdAt = "2026-01-02T10:00:00.000Z";
second.createdAt = "2026-12-02T10:00:00.000Z";
for (const record of snapshot.applicationRecords) record.activity = [];
snapshot.applicationRecords[0].activity.push(
  first,
  second,
  { ...first, id: "invalid-date", createdAt: "not-a-date" },
);
const dashboard = buildDashboardPageData(recruiter, snapshot);
const firstIndex = dashboard.recentActivity.findIndex((item) => item.id === first.id);
const secondIndex = dashboard.recentActivity.findIndex((item) => item.id === second.id);
expect(firstIndex).toBeGreaterThanOrEqual(0);   // the fixture really is present
expect(secondIndex).toBeGreaterThanOrEqual(0);
expect(secondIndex).toBeLessThan(firstIndex);   // December before January: sorted by instant
expect(dashboard.recentActivity.at(-1)?.when).toBe("Unknown date");
```

The two `toBeGreaterThanOrEqual(0)` lines are not padding. `findIndex` returns `-1` when the item is missing, and `-1 < -1` is false but `-1 < 0` is true, so without them a fixture that silently disappeared could still satisfy the ordering assertion. Prove the data is there, then assert the order. It checks December precedes January and invalid output is `Unknown date`. The interview half uses the reverse order and checks January precedes December. To debug a failure, inspect the internal sort object: if it has only `when`, formatting happened too early. If `Date.parse` returns `NaN`, check the formatter fallback and the invalid-last branch together.



The jobs test changes one related application to `active` and another to `hired`, then compares the row count to the active subset:

```ts
// src/features/shared/server/page-data.test.ts:72-85
const snapshot = await snapshotClone();
const firstJob = snapshot.jobs[0];
const related = snapshot.applicationRecords.filter((record) => record.job.id === firstJob.id);
related[0].application.status = "active";
related[1].application.status = "hired";
const jobs = buildJobsPageData(recruiter, snapshot);
expect(jobs.jobRows.find((row) => row.id === firstJob.id)?.activeApplications).toBe(
  related.filter((record) => record.application.status === "active").length,
);

const empty: WorkspaceSnapshot = { users: [], jobs: [], applicationRecords: [] };
expect(buildJobsPageData(recruiter, empty).highlightedJob).toBeNull();
```

This prevents an `every` assertion on an empty list from passing. It also calls the builder with an empty snapshot and expects `highlightedJob` to be null. A component test or browser run would then verify the empty message, but the builder test catches the original dereference before rendering.

Note what the second half does **not** cover: `highlightedJob: null` is tested at the builder, while the JSX branch in `jobs-screen.tsx` that consumes it - the branch that used to crash on `.title` - has no test at all. Closing that needs `@testing-library/react`, which this project does not install. One render assertion would do it:

```ts
render(<JobsScreen data={{ ...emptyData, highlightedJob: null }} />);
expect(screen.getByText("No jobs are available to highlight yet.")).toBeInTheDocument();
```

Until that exists, say "inspected in source" rather than "tested", which is what `VERIFICATION.md` does.

The final test captures a deep original of both the resolved snapshot and raw dataset:

```ts
// src/features/shared/server/page-data.test.ts:87-97
const snapshot = await snapshotClone();
const rawBefore = structuredClone(await getHiringDataset());
const before = structuredClone(snapshot);
buildDashboardPageData(recruiter, snapshot);
buildDecisionsPageData(recruiter, snapshot);
buildInterviewsPageData(recruiter, snapshot);
buildJobsPageData(recruiter, snapshot);
expect(snapshot).toEqual(before);
expect(await getHiringDataset()).toEqual(rawBefore);
```

It runs all four builders, then compares both originals. This specifically protects against `.sort()` on a shared array. The `structuredClone` before the operation is the whole trick: comparing an object to itself always passes, however badly the code mutated it. Always clone before, never after.

The project has no database and no authenticated session. These tests prove projection and view-model behavior for the seeded read path. They do not prove database isolation, tenant policy, browser layout, or a future write command. The `npm run build` and `npm run lint` checks cover Next compilation and static analysis; `npm test` covers the seven focused regression scenarios.

If a test unexpectedly passes, inspect the fixture before changing the assertion. A role test needs at least one decision with a nonempty compensation band. A chronology test needs enough events for both altered IDs to survive the dashboard slice. An active-count test needs records in more than one status. These are examples of vacuous tests: `every` over an empty list and an index comparison where both IDs are absent can hide a broken setup. The checked-in tests assert that IDs are found or that a known marker is present before checking the negative case.

The deterministic tie policy is also a debugging aid. Two records with equal epoch milliseconds appear in ID order within the configured runtime. The current ASCII identifiers are predictable; locale-aware comparison of future non-ASCII IDs would need an explicit locale or code-point comparator for cross-runtime guarantees. If output changes between runs, check for an in-place sort or a comparator that returns zero for distinct records. Stable output makes a review diff meaningful and keeps a page from flickering when the seeded data contains a tie.
