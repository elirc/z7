# Testing Strategy Notes

## Current verification level

What is wired today (`package.json:5-10`):
- `npm run lint` (ESLint with `eslint-config-next`)
- `npm run build`
- `npm test` → `vitest run`, with `environment: "node"` and the `@` alias (`vitest.config.ts:4-13`)

Outcomes below describe what the assertions expect; the suite was not re-run for this document.

## The automated test file

`src/features/shared/server/page-data.test.ts` (8 cases) works on a `structuredClone` of the cached snapshot (`:26-28`), so it can mutate data without touching the shared cache, and calls the pure `build*PageData` functions directly.

| Case | Lines | What it protects |
|---|---|---|
| compensation for authorized roles only | `:31-39` | recruiter sees the band; interviewer rows lack the key |
| sorting raw timestamps before formatting | `:41-70` | activity newest-first, interviews soonest-first, invalid dates last as "Unknown date" |
| active application count and empty highlighted job | `:72-85` | jobs page counts only `status === "active"`; empty snapshot gives `highlightedJob: null` |
| no mutation of the cached snapshot | `:87-97` | builders are pure with respect to both the snapshot and the raw dataset |
| full compensation role matrix | `:99-108` | all five roles, key present exactly for admin/recruiter/hiring_manager |
| offsets, year boundaries, ties, invalid instants | `:110-133` | exact ordering through both builders, including time-zone offsets |
| historical-only stages and empty job data | `:135-153` | rejected applications excluded; empty dataset summary is `[0, 0, 0]` |
| paused applications excluded | `:154-172` | records the product decision that "active pipeline" means `status === "active"` only |

## Blind spots

- `canViewNote` has no tests at all, and the notes mapper (`src/features/notes/server/get-notes-page-data.ts:9-51`) has no pure builder to test against.
- The candidates mapper and the API route are untested.
- Nothing renders a component; JSX regressions are caught only by `npm run build`.

## Recommended next automated tests

1. Pure tests for `src/features/shared/server/permissions.ts` (`canViewNote` matrix).
2. A `buildNotesPageData` refactor plus tests for `hiddenCount`.
3. A route test for `src/app/api/workspace/route.ts` asserting the response shape.

## Manual review checklist

- Can the page render without raw dataset knowledge leaking into the component?
- Are sensitive fields filtered before render?
- Does a feature mapper contain page logic rather than generic domain rules?
- If the dataset changed shape, would the type system point to the right files?

## Exercise

**Goal:** close the biggest gap. **Check:** add `src/features/shared/server/permissions.test.ts` with at least eight `canViewNote` cases (two per visibility level plus the admin and author overrides); `npm test` should report the new file alongside `page-data.test.ts`.
</content>
