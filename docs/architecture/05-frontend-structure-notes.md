# Frontend Structure Notes

Frontend baseline:
- React with Next.js App Router
- feature-first organization
- route files in `src/app/*` should stay thin and compose feature modules
- server-rendered pages where practical
- client components used intentionally for interactivity-heavy workflows

Current structure direction:
- `src/features/dashboard/*`
- `src/features/jobs/*`
- `src/features/candidates/*`
- `src/features/interviews/*`
- `src/features/notes/*`
- `src/features/decisions/*`
- `src/features/shared/*`

Current scaffold:
- `src/app/page.tsx` delegates to the dashboard feature
- `src/features/dashboard/components/dashboard-home.tsx` owns the main screen
- `src/features/shared/components/app-shell.tsx` holds shared page chrome

Current route map:
- `src/app/page.tsx`
- `src/app/jobs/page.tsx`
- `src/app/candidates/page.tsx`
- `src/app/interviews/page.tsx`
- `src/app/notes/page.tsx`
- `src/app/decisions/page.tsx`

What belongs in route files:
- call the feature server mapper
- pass mapped data into the feature screen
- remain easy to read in under 20 seconds

What does not belong in route files:
- permission rules
- data joins
- aggregation logic
- formatting-heavy view model construction

Rule of thumb:
- pages assemble screens
- feature folders own feature UI, view models, local schemas, and server-facing calls
- cross-feature UI patterns go in `src/features/shared`

Current shared frontend building blocks:
- `src/features/shared/components/app-shell.tsx`
- `src/features/shared/components/section-card.tsx`
- `src/features/shared/components/status-badge.tsx`

Notes on the current code:
- Every page is an async server component; there are no client components (`"use client"`) and no client-side state library, which matches the "server-rendered page data" decision in `01-major-decisions-log.md`.
- Screen props are typed from the mapper itself, for example `Awaited<ReturnType<typeof getCandidatesPageData>>` (`src/features/candidates/components/candidates-screen.tsx:6`), so changing a mapper's return shape is a compile error in its screen.
- Feature folders currently hold `components/` and `server/` only; there are no feature-local schemas yet.

Exercise: **Goal:** confirm there is no client code. **Check:** grep `src/` for `"use client"`; expect zero matches.

Why this is a good training shape:
- each screen is owned by a feature
- each screen can be traced back to one server mapper
- shared UI stays limited and intentional
