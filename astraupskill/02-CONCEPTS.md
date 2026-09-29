# 2. Concepts: project data before presentation

*Time: about 50 minutes.*

## Three layers

There are three separate concerns in this feature. The dataset stores normalized records. The shared service resolves relations. A page-data builder projects a shape suited to one screen. Keeping those layers separate prevents a component from deciding whether a candidate, application, or job owns a field. It also gives tests a narrow seam: provide the already resolved snapshot and inspect the result.

A permission check must affect serialization. The original decisions mapper always returned `compensationBand`. The screen later decided whether to display it, but a restricted client could still receive the value in the React payload. The repaired mapper uses an object spread only when `canViewCompensation(currentUser)` is true:

```ts
...(canSeeCompensation
  ? { compensationBand: record.decision!.compensationBand }
  : {}),
```

For an interviewer, `JSON.stringify(result)` therefore contains no salary marker and the property is absent. An absent key is easier to audit than a value that is merely hidden by a component branch.

## Order by the instant, not the label

Ordering must use the stored instant, not its display label. `formatDateTime` converts a timestamp to a Los Angeles label such as `Apr 5, 6:00 AM`. Lexicographic comparison of those labels puts `Dec` before `Jan` and can disagree with chronology. The builders retain `timestamp` internally, compare `Date.parse(timestamp)`, apply a documented invalid-last policy, use the record ID as a deterministic tie breaker, and only then format. Offset-bearing ISO strings are compared by their instant.

## Invalid input has a policy

Invalid input has an explicit display policy. `formatDateTime` and `formatDate` check `date.getTime()` and return `Unknown date` for an invalid value. The sorter sends invalid timestamps after valid ones. This avoids an exception while keeping bad seed data visible. It is not a claim that invalid timestamps are acceptable for a future write API; a write boundary should reject them.

An active application is one whose `application.status === "active"`. A historical hired, rejected, paused, or withdrawn record can still belong to a job but should not inflate the active pipeline count or open stages. This is a domain rule in the jobs view-model. An empty jobs array is valid input to the builder, so `highlightedJob` is nullable and the component describes the empty state.

### This one is a product decision, not a defect

Be honest about what just happened in that paragraph. `ApplicationStatus` has five members (`src/features/shared/types/hiring.ts:21-26`):

```ts
export type ApplicationStatus =
  | "active"
  | "paused"
  | "withdrawn"
  | "rejected"
  | "hired";
```

The change defines "active pipeline" as **exactly** `status === "active"`, which silently puts `paused` on the excluded side:

```ts
// src/features/jobs/server/get-jobs-page-data.ts:22-24
const applications = snapshot.applicationRecords.filter(
  (record) => record.job.id === job.id && record.application.status === "active",
);
```

`hired`, `rejected` and `withdrawn` are unarguable - those candidates have left the pipeline. `paused` is arguable: a paused candidate is usually still *in* the requisition, waiting on a budget approval or a reschedule, and a recruiter looking at "3 active applications" may reasonably expect them to be counted. No requirement, ticket or product note says which is wanted; the choice was made here, in code, by whoever wrote the filter.

That distinction matters more than the answer. Three of the four changes in this course are defect fixes - the code did something demonstrably wrong. This one changes what a number *means* on a screen a recruiter uses to make decisions, so it needs a product owner, not a reviewer. The questions to put to them: does a paused application still hold headcount? Should the bottleneck line describe a paused candidate's next step? Should the row show "3 active, 1 paused" rather than folding the decision into one number?

Until someone answers, write the current policy down where it can be found - ideally as a test:

```ts
it("excludes paused applications from the active pipeline count", async () => {
  const snapshot = await snapshotClone();
  const job = snapshot.jobs[0];
  const related = snapshot.applicationRecords.filter((r) => r.job.id === job.id);
  related[0].application.status = "active";
  related[1].application.status = "paused";
  const rows = buildJobsPageData(recruiter, snapshot).jobRows;
  // DECISION (2026-09): paused is NOT active pipeline. Change this test, not the
  // filter, if product decides otherwise.
  expect(rows.find((row) => row.id === job.id)?.activeApplications).toBe(1);
});
```

A test that names a decision is cheaper than a comment, because it fails when someone changes the behavior by accident.

## The shared snapshot

Finally, `React.cache` does not make mutation safe. The repository returns a shared seeded object within a request. `.sort()` mutates its receiver, so builders sort newly mapped arrays and never `snapshot.applicationRecords`, child arrays, or dataset arrays directly. Tests compare a deep clone before and after all builders to protect that contract.

The distinction between a relation and a projection is useful when requirements change. The application record keeps IDs and complete related entities because several screens need them. The decisions DTO deliberately narrows that record to candidate, role, stage, recommendation, summary, and an optional band. A job row has a different purpose: it reports pipeline pressure and therefore derives counts from active applications. Reusing one “universal” DTO would either leak fields or force every consumer to repeat policy and filtering. Feature-specific builders make the intended contract visible in code review.

The sorting policy also separates data quality from presentation. An invalid timestamp is placed after valid records and rendered with a visible fallback, so a bad seed item cannot crash a dashboard or displace all valid items. That policy is appropriate for a read-only teaching fixture. If a write path is added, its schema should reject malformed ISO strings before they reach the repository. The read fallback should remain as a defensive last line because old data can outlive the validation that created it.
