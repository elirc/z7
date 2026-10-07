# Architecture Docs

This folder explains how the Hiring Pipeline Tracker is shaped and why.

Recommended reading order:
1. `00-project-goals.md`
2. `01-major-decisions-log.md`
3. `03-domain-model-notes.md`
4. `04-data-flow-notes.md`
5. `05-frontend-structure-notes.md`
6. `06-backend-services-notes.md`
7. `07-auth-and-permissions-notes.md`
8. `08-testing-strategy-notes.md`
9. `09-future-extension-risks.md`
10. `02-options-considered.md`

What these docs are for:
- teach a new developer how the app is organized
- explain the code paths that matter most
- preserve tradeoffs instead of only final answers

Current implementation shape:
- Next.js full-stack monolith
- feature-first organization
- application-centric recruiting workflow
- shared repository and service helpers
- server-side permission filtering for sensitive data

## What exists in code today

- Six page routes (`src/app/page.tsx`, `jobs`, `candidates`, `interviews`, `notes`, `decisions`) and one API route (`src/app/api/workspace/route.ts`).
- One static dataset (`src/features/shared/data/hiring-dataset.ts`) behind a one-line repository (`src/features/shared/server/hiring-repository.ts:5`).
- A hard-coded current user, the recruiter `user_jordan` (`src/features/shared/server/current-user.ts:5`).
- Two permission helpers (`src/features/shared/server/permissions.ts:12-50`) used by the notes and decisions pages only.
- One Vitest file with eight cases (`src/features/shared/server/page-data.test.ts`).
- No writes of any kind: the app is read-only.

## Confirmed findings to read about first

- Role rules disagree about coordinators and hiring managers (`permissions.ts:8-18`) — see `07-auth-and-permissions-notes.md`.
- `canViewNote` has no tests — see `08-testing-strategy-notes.md`.
- The snapshot join loads the whole dataset per request (`src/features/shared/server/hiring-service.ts:38-86`) — see `09-future-extension-risks.md`.

## Exercise

**Goal:** check the docs against the code. **Check:** for each file named in `04-data-flow-notes.md`, open it at the cited lines and confirm the described behavior; note any line that has drifted.
