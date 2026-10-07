# File Reading Order

Paths are relative to the repository root; line numbers refer to this clone. Each pass ends with a check.

## Pass 1: Understand the request flow

1. `src/app/page.tsx` (`:4-8`) — the route entry.
2. `src/features/dashboard/server/get-dashboard-page-data.ts` — loader (`:11-18`) and pure builder (`:34-106`).
3. `src/features/shared/server/current-user.ts` — the hard-coded recruiter (`:5`).
4. `src/features/shared/server/hiring-service.ts` — the snapshot join (`:38-86`).
5. `src/features/shared/server/hiring-repository.ts` — one cached line (`:5`).
6. `src/features/shared/data/hiring-dataset.ts` — the raw data.
7. `src/features/dashboard/components/dashboard-home.tsx` — rendering.

**Check:** write the seven files as a call chain and mark which ones are wrapped in React `cache()`.

## Pass 2: Understand shared UI and page composition

1. `src/features/shared/components/app-shell.tsx`
2. `src/features/shared/components/section-card.tsx`
3. `src/features/shared/components/status-badge.tsx`
4. `src/app/globals.css`

**Check:** find where `getPriorityTone` (`src/features/shared/server/hiring-service.ts:119-130`) feeds `StatusBadge`, and name the four tones.

## Pass 3: Compare features

1. `src/app/jobs/page.tsx`
2. `src/features/jobs/server/get-jobs-page-data.ts` (active-only filter at `:23`)
3. `src/features/jobs/components/jobs-screen.tsx`
4. `src/app/notes/page.tsx`
5. `src/features/notes/server/get-notes-page-data.ts` (filtering at `:15-36`)
6. `src/features/shared/server/permissions.ts` (`:8-50`)
7. `src/features/notes/components/notes-screen.tsx`

**Check:** explain why the jobs mapper can be tested with a cloned snapshot but the notes mapper cannot (it has no pure builder).

## Pass 4: Read the tests

1. `src/features/shared/server/page-data.test.ts` — eight cases over the pure builders.

**Check:** for each case, name the mapper line it protects (see `docs/architecture/08-testing-strategy-notes.md`).

## Why this order works

- It teaches execution flow before implementation details.
- It shows the difference between shared server logic and feature-specific mapping.
- It highlights permissions as a cross-cutting concern without scattering them everywhere.
</content>
