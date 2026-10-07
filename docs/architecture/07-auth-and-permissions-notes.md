# Auth And Permissions Notes

## Current approach

The project uses a demo current-user model: `src/features/shared/server/current-user.ts:5-16` always returns the dataset user `user_jordan`, a recruiter (`src/features/shared/data/hiring-dataset.ts:6-8`). There is no login, cookie, session or middleware. To study another role, change the id on line 5 or the user's `role` in the dataset.

The active user is intentionally fixed so a new developer can study permission flow without first wiring a real auth provider.

## Current roles in the dataset

`AppRole` (`src/features/shared/types/hiring.ts:1-6`): `admin`, `recruiter`, `hiring_manager`, `interviewer`, `coordinator`. The dataset has one or two users of each (`hiring-dataset.ts:5-55`).

## What is protected today

### Notes

`canViewNote` (`src/features/shared/server/permissions.ts:20-50`):

| Note visibility | Who can see it |
|---|---|
| any | the author, and any `admin` (`:28-30`) |
| `private` | nobody else (`:32-34`) |
| `hiring_team` | "leadership" roles (`admin`, `recruiter`, `coordinator`, `:8-10`), plus the application's recruiter and hiring manager (`:36-42`) |
| `interview_panel` | anyone on any interview panel for the application, the recruiter and hiring manager, and leadership roles (`:44-49`) |

The notes page applies this per note (`src/features/notes/server/get-notes-page-data.ts:15-36`).

### Compensation data

`canViewCompensation` (`permissions.ts:12-18`) allows `admin`, `recruiter` and `hiring_manager`. The decisions mapper omits the `compensationBand` key for everyone else (`src/features/decisions/server/get-decisions-page-data.ts:40-42`). Two decisions in the dataset carry a band (`hiring-dataset.ts:435`, `:445`).

## Important design rule

Permissions are enforced before data reaches the UI. That matters because:
- UI-only hiding is not security;
- API routes and pages should follow the same permission rules;
- future client-side interactivity should not weaken sensitive-field handling.

## Review findings

1. **Inconsistent definition of "leadership".** `coordinator` counts as leadership for `hiring_team` notes (`permissions.ts:9`) but cannot see compensation (`:12-18`), while `hiring_manager` can see compensation but is *not* leadership, so a hiring manager sees `hiring_team` notes only on their own applications. If coordinators are schedulers, they now read hiring-team discussion that hiring managers of other roles cannot.
2. **Admins read private notes** (`:28`). That may be intended, but "private" then means "private except from admins", which the visibility name does not say.
3. **Only two pages filter.** Dashboard, jobs, candidates and interviews return every record regardless of role, and the decisions page still shows `summary` and `recommendation` to interviewers and coordinators (`get-decisions-page-data.ts:39-43`).
4. **The API route has no guard.** `src/app/api/workspace/route.ts:6-24` would need an auth check the moment `current-user.ts` becomes request-aware.
5. **No test covers `canViewNote`.** The only test file (`src/features/shared/server/page-data.test.ts`) exercises compensation, ordering and job counts.

## What this would look like later

When real auth is added:
- `current-user.ts` becomes request-aware (cookies or headers) and returns `null` for anonymous users;
- every page and the API route must handle that `null`;
- the permission helpers should remain reusable, and feature mappers should keep calling them.

## Junior pitfall

A junior engineer often checks permissions in components because that is where the data is visible. The stronger pattern: decide access on the server and send only authorized fields forward.

## Exercises

1. **Goal:** see the note matrix change. **Check:** set `CURRENT_USER_ID` (`current-user.ts:5`) to the dataset's interviewer and open `/notes`; the "hidden" count rises. Repeat with the coordinator and compare the visible notes against the table above.
2. **Goal:** write the missing tests. **Check:** add table-driven tests for `canViewNote` covering every (role, visibility, relationship) combination in the table; at least one case should assert finding 1's coordinator behavior explicitly so a future change has to update it deliberately.
3. **Goal:** decide finding 1. **Check:** write a one-paragraph product decision on whether coordinators should see `hiring_team` notes, then change `isLeadershipRole` (`permissions.ts:8-10`) or leave it, and update the test to match.
</content>
