# 3. Worked change

The first defect is visible in `src/features/decisions/server/get-decisions-page-data.ts`. The old mapper copied `record.decision!.compensationBand` for every current user. The existing `canViewCompensation` function already expressed the policy, so the change reuses it rather than inventing a new role matrix. The function now awaits the current user and snapshot, then delegates to `buildDecisionsPageData(currentUser, snapshot)`. The builder computes `canSeeCompensation` once and conditionally adds the key. Authorized users preserve the exact band; unauthorized users receive no `compensationBand` property.

The second defect is presentation-time ordering. The dashboard used `right.when.localeCompare(left.when)` after formatting. Interviews did the same with `scheduledAt`. The repaired builders create internal objects with `timestamp`, sort those objects, slice or map them, then call `formatDateTime`. The comparator handles four cases: valid versus valid by epoch milliseconds, invalid versus valid with invalid last, invalid versus invalid by ID, and equal valid instants by ID. That policy is deterministic and does not depend on locale month names.

The relevant dashboard source pattern is:

```ts
const recentActivity = snapshot.applicationRecords
  .flatMap((record) => record.activity.map((event) => ({
    id: event.id,
    title: event.title,
    detail: event.detail,
    timestamp: event.createdAt,
    role: record.job.title,
  })))
  .sort(compareTimestampsDesc)
  .slice(0, 6)
  .map(({ timestamp, ...item }) => ({
    ...item,
    when: formatDateTime(timestamp),
  }));
```

This is a production-source excerpt, not a complete test. The runnable assertions are in `src/features/shared/server/page-data.test.ts`.

The jobs change has two pieces, and they are not the same kind of change. The old row selected every application for a job. The new filter requires `record.application.status === "active"` before counting or deriving `openStages`.

Mark that first piece clearly: **it is a product decision, not a defect fix.** `hired`, `rejected` and `withdrawn` applications are unambiguously out of the pipeline, but `paused` is a judgement call, and no requirement in this repository settles it. The decision taken here - paused does not count - is now pinned by a test named "excludes paused applications from the active pipeline count" in `src/features/shared/server/page-data.test.ts`, with a comment saying who should be asked before it changes. See `02-CONCEPTS.md` for the questions a product owner would need to answer. The second piece, the null `highlightedJob`, is a plain defect fix: the old code dereferenced `snapshot.jobs[0].title` and crashed on an empty dataset. The first job’s stage template still comes from the job itself. `highlightedJob` is now `snapshot.jobs[0]` or `null`. `JobsScreen` checks the value before reading `.title` or `.stages`, and shows “No jobs are available to highlight yet.” for an empty dataset.

The formatter change is deliberately small:

```ts
const date = new Date(value);
return Number.isNaN(date.getTime())
  ? "Unknown date"
  : fullDateFormatter.format(date);
```

The same guard applies to short dates. This is a display fallback; it does not silently repair or reorder the source timestamp.

The repository is intentionally unchanged. `getHiringDataset` uses `cache(async () => hiringDataset)`, so the implementation treats the result as read-only. The test clones a resolved snapshot, runs every builder, and checks both the clone and raw cached dataset remain equal to their independent originals. No database, mutation endpoint, or auth system was added.

One subtle failure mode is sorting the children while resolving relations. `getWorkspaceSnapshot` already sorts each application’s filtered activity list, which is a new array returned by `filter`; that operation does not reorder `dataset.activity`. A page builder that sorts `snapshot.applicationRecords` itself would be different because that array is shared by the cached snapshot. The implementation maps activity to new objects first, and the same pattern is used for interviews. Keeping this distinction in the review notes helps a maintainer decide whether a new `.sort()` is safe by looking at the array’s origin.

The tests are intentionally not a browser snapshot suite. A browser assertion that a compensation badge is absent could pass even when the value travelled in the server payload. A pure DTO assertion sees the boundary where the sensitive value must disappear. Likewise, a visual ordering test can miss a year-boundary bug if the fixture has only April labels. The test fixture changes actual ISO values to force the failure mode.
