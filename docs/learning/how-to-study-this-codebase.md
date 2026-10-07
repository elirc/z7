# How To Study This Codebase

## The right mindset

Do not read this repo folder-by-folder. Read it by execution path.

The main question to ask is:
- "When a page renders, which files participate, and why does each one exist?"

## Recommended study loop

1. Read `docs/architecture/00-project-goals.md`.
2. Read `docs/architecture/03-domain-model-notes.md`.
3. Read `docs/architecture/04-data-flow-notes.md`.
4. Pick one feature route.
5. Trace it from page entry to feature server mapper to shared service to dataset to screen component.
6. Compare what you saw to `docs/learning/build-journal.md`.
7. Write down where you expected logic to live before checking the code.

## First feature to study

Start with the dashboard (paths relative to the repository root):
- route: `src/app/page.tsx`
- feature mapper: `src/features/dashboard/server/get-dashboard-page-data.ts`
- shared service: `src/features/shared/server/hiring-service.ts`
- repository: `src/features/shared/server/hiring-repository.ts`
- data source: `src/features/shared/data/hiring-dataset.ts`
- screen: `src/features/dashboard/components/dashboard-home.tsx`

## Questions to ask while reading

- Why is the route file small?
- Why is the feature mapper not shared across all pages?
- Why is the repository so boring?
- Which file should change if note permissions change? (`src/features/shared/server/permissions.ts:20-50`)
- Which file should change if the shape of the dashboard cards changes? (`get-dashboard-page-data.ts:66-91` and `dashboard-home.tsx`)
- Which file should change if the storage layer becomes PostgreSQL? (`hiring-repository.ts`, and probably `hiring-service.ts:38-86` once joins move into queries)

## A hands-on exercise per level

- **Junior.** **Goal:** see a role change. **Check:** change `CURRENT_USER_ID` in `src/features/shared/server/current-user.ts:5` to the interviewer's id from the dataset and reload `/decisions`; the compensation column disappears.
- **Mid-level.** **Goal:** find intentionally repeated logic. **Check:** compare `compareTimestampsDesc` in the dashboard mapper (`:20-32`) with `compareTimestampsAsc` in the interviews mapper (`src/features/interviews/server/get-interviews-page-data.ts:20-32`); decide whether they should be shared and where.
- **Senior.** **Goal:** find where complexity will accumulate. **Check:** list every place that iterates the full snapshot (`getWorkspaceSnapshot` plus each mapper) and estimate the cost with 10,000 applications.

## What to notice as you level up

Junior:
- notice where the code lives
- notice what data each file receives

Mid-level:
- notice what logic is intentionally repeated per feature and what is intentionally shared
- notice which files are stable boundaries versus just convenient helpers

Senior:
- notice what can be swapped later without rewriting feature screens
- notice where future complexity will accumulate first
</content>
