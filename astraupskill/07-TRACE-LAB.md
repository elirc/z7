# 7. Trace lab

Trace `/decisions` from `src/app/decisions/page.tsx`. The Server Component awaits `getDecisionsPageData`. That function starts `getCurrentUser()` and `getWorkspaceSnapshot()` in parallel. The repository returns the seeded object through a request-scoped `React.cache`. The service resolves applications to candidates, jobs, recruiters, hiring managers, interviews, assignments, notes, decisions, and activity. The decisions builder filters records with a decision, maps stage labels, and checks `canViewCompensation` before adding the band. `DecisionsScreen` receives a DTO that already excludes the secret for restricted roles.

Trace `/jobs` with an empty fixture. The jobs page calls `getJobsPageData`, which delegates to `buildJobsPageData`. The summary reduces an empty jobs array to zero. `jobRows` is empty. `highlightedJob` becomes null. The component’s conditional branch renders the empty message and never evaluates `highlightedJob.title`.

Trace an activity timestamp. The dashboard maps each event to an internal `{ timestamp }` object. The comparator parses the raw string, sends invalid timestamps after valid ones, sorts valid instants numerically, and breaks ties by ID. Only after the six-item slice does the builder call `formatDateTime`. An invalid value displays `Unknown date`; the builder remains finite. Interviews follow the same ascending policy.

For a future write request, use this proposed trace, clearly unimplemented:

```http
PATCH /api/applications/{applicationId}/stage
Content-Type: application/json

{"expectedVersion":3,"nextStage":"panel_interview"}
```

The proposed handler would authenticate an actor, load membership and application version, verify a legal transition, and persist stage plus activity atomically. A stale version should return a conflict with no side effect. An unauthorized actor, missing application, invalid transition, or persistence failure should also leave stage and activity unchanged. No route handler or command in this project performs those writes; this trace is a later exercise rather than evidence.

Review questions: Does the DTO omit sensitive fields before serialization? Are raw timestamps sorted before labels? Are invalid dates visible with a deterministic fallback? Are historical applications excluded from active counts? Can an empty collection reach a component without a dereference? Do builders avoid mutating `React.cache` output? Are demo identity and read-only limitations stated? Each question maps to a focused test or source inspection.

For debugging, log the internal fields only in a local test, never in a client response. A useful temporary assertion is `expect(events.map((event) => event.id)).toEqual([...])` immediately after the raw sort and another is `expect(Object.hasOwn(restricted.decisions[0], "compensationBand")).toBe(false)`. Remove diagnostic logs before delivery. The final implementation keeps the public shape small and lets the tests observe IDs, status filters, and fallback labels without exposing the entire seeded dataset.
