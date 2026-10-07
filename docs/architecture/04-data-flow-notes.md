# Data Flow Notes

Line numbers refer to this clone. Paths are relative to the repository root.

## Main request flow

For page routes, the path is:
1. `src/app/*/page.tsx` — a three-line async server component.
2. A feature server mapper in `src/features/*/server/get-*-page-data.ts`.
3. Shared service helpers in `src/features/shared/server/hiring-service.ts`.
4. The shared repository in `src/features/shared/server/hiring-repository.ts`.
5. The typed dataset in `src/features/shared/data/hiring-dataset.ts`.
6. A presentational feature component in `src/features/*/components/*`.

## Example: dashboard page

1. `src/app/page.tsx:4-8` awaits `getDashboardPageData()` and spreads the result into `DashboardHome`.
2. `src/features/dashboard/server/get-dashboard-page-data.ts:11-18` loads the current user and the workspace snapshot in parallel, then calls the pure function `buildDashboardPageData` (`:34-106`).
3. `src/features/shared/server/current-user.ts:7-16` returns the user whose id is hard-coded as `user_jordan` (`:5`), a recruiter in the dataset (`src/features/shared/data/hiring-dataset.ts:6-8`).
4. `src/features/shared/server/hiring-service.ts:38-86` (`getWorkspaceSnapshot`) joins applications with their candidate, job, recruiter, hiring manager, interviews, assignments, notes, decision and activity, throwing if any reference is broken (`:53-55`), and sorts records by `updatedAt` descending (`:82-84`).
5. `src/features/shared/server/hiring-repository.ts:5` returns the static dataset.
6. The mapper shapes view data: stage counts (`:35-42`), the six newest activity events sorted by parsed timestamp with invalid dates last (`:20-32`, `:43-58`), four "attention items" (`:96-103`).
7. `src/features/dashboard/components/dashboard-home.tsx` renders it.

All three server helpers are wrapped in React's `cache()` (`current-user.ts:7`, `hiring-repository.ts:5`, `hiring-service.ts:38`), so within one server render they run once no matter how many mappers call them.

## Why this matters

This structure prevents three common failures:
- route files becoming business-logic dumps
- UI components pulling raw, storage-shaped data directly
- permission rules getting copied into multiple components

## Permission flow

The notes and decisions pages are the clearest examples:
- `src/features/notes/server/get-notes-page-data.ts:15-36` filters each application's notes through `canViewNote` before mapping them, and reports how many were hidden (`:38-40`).
- `src/features/decisions/server/get-decisions-page-data.ts:21-47` adds `compensationBand` to a row only when `canViewCompensation(currentUser)` is true (`:40-42`), so the key is absent, not just empty, for other roles.
- `src/features/shared/server/permissions.ts` holds both rules (`:12-50`).
- The UI receives only already-approved data.

Every other mapper (dashboard, jobs, candidates, interviews) applies no role filtering: all roles see every application, interview and candidate summary.

## API flow

One route handler exists: `src/app/api/workspace/route.ts:6-24`. It returns the current user's id, name and role plus three counts (jobs, applications, scheduled interviews), reusing the same cached service layer as the pages. It performs no authentication or permission check of its own; with a hard-coded current user that is harmless today, but it is the first route to revisit when real auth arrives.

## Later migration path

When the project moves to PostgreSQL:
- feature page mappers should stay roughly the same, because most of them already expose a pure `build*PageData(currentUser, snapshot)` function;
- shared services should stay roughly the same;
- the main swap should happen inside `hiring-repository.ts`. The current `getWorkspaceSnapshot` loads and joins **everything** in memory, which will not scale; a database-backed version needs per-page queries.

## Exercises

1. **Goal:** confirm `cache()` deduplication. **Check:** add a `console.log` inside `getHiringDataset` and load `/`; one log line per request, even though both `getCurrentUser` and `getWorkspaceSnapshot` call it.
2. **Goal:** find the page without a pure builder. **Check:** compare the mappers; notes is the only one that does not export a `build*` function, which is why `src/features/shared/server/page-data.test.ts` cannot test it with a cloned snapshot. Refactor it to `buildNotesPageData(currentUser, snapshot)`.
3. **Goal:** see the broken-reference guard. **Check:** change one application's `jobId` in the dataset to a nonexistent id; every page now throws "Application ... has an invalid relationship." Restore it afterwards.
</content>
