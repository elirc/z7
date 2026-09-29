# 1. Codebase map

*Time: about 20 minutes.*

Start at `src/app/page.tsx`. It awaits `getDashboardPageData()` and passes the result to `DashboardHome`. The page is a Server Component by default, so data assembly remains on the server. The same pattern appears in `src/app/decisions/page.tsx`, `jobs/page.tsx`, and `interviews/page.tsx`. The components render props; they do not reach into the dataset.

`src/features/shared/data/hiring-dataset.ts` is the only source of records. Its `HiringDataset` contains users, jobs, candidates, applications, interviews, assignments, notes, decisions, and activity. `src/features/shared/server/hiring-repository.ts` returns this seeded object through `React.cache`. `src/features/shared/server/hiring-service.ts` resolves IDs into `ApplicationRecord` objects. It builds user, candidate, and job maps, then filters child collections by application ID. A missing relation throws, which makes malformed seed data visible during page rendering.

The page-data functions are the view-model boundary. `getDecisionsPageData` loads the current user and snapshot in parallel, filters records with decisions, and returns display fields. `getDashboardPageData` computes metrics, stage groups, attention items, and activity. `getInterviewsPageData` resolves interview context and interviewer load. `getJobsPageData` combines each job with its applications and stage template. The repair exports `build...PageData` helpers so tests can pass a known user and cloned snapshot without mocking the fixed-user provider.

Permissions live in `src/features/shared/server/permissions.ts`. `canViewCompensation` allows admin, recruiter, and hiring manager roles. `canViewNote` retains the existing author/admin exception and visibility rules. The change uses the compensation predicate to omit the sensitive key from the DTO itself; CSS hiding is not a security boundary.

The consumers matter. `DecisionsScreen` conditionally displays the band, `JobsScreen` displays the highlighted template, and `DashboardHome`/`InterviewsScreen` display formatted dates. The job component now accepts `highlightedJob: null` and renders a clear message. The API route at `src/app/api/workspace/route.ts` is a read-only route handler and is not a write endpoint. Next's installed docs in `node_modules/next/dist/docs/01-app/01-getting-started/` describe Server Components, data fetching, and route handlers used by this structure.
