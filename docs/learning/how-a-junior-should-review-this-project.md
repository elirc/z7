# How A Junior Should Review This Project

Use this review order:
1. Read the goal and decision docs first.
2. Start with one route file, not the whole directory tree.
3. Follow the route into the feature server mapper.
4. Follow the mapper into shared server code.
5. Find the raw data source.
6. Return to the screen component and see what data shape it expects.
7. Write down which file you think should change for each type of future requirement.

Common junior mistake:
- Reading files in directory order instead of by request flow.

Helpful prompts to ask yourself:
- If note visibility changed tomorrow, where would I edit first?
- If PostgreSQL replaced the in-repo dataset, which files would remain stable?
- If a new page needed the same application record shape, should it reuse the shared service or copy a mapper?
- Which parts of this repo are domain logic and which are presentation choices?

## Practice review: what a careful reviewer finds today

Use these as answer keys after doing your own pass. Each is confirmed in the code.

1. `src/features/shared/server/permissions.ts:8-10` treats `coordinator` as leadership for notes, but `:12-18` denies coordinators compensation and gives it to hiring managers. Ask: is that intended?
2. `src/features/notes/server/get-notes-page-data.ts:9-51` is the only mapper without a pure `build*` function, which is why it has no test.
3. `src/app/api/workspace/route.ts:6-24` has no auth or permission check; fine with a hard-coded user, not fine later.
4. `src/features/shared/server/hiring-service.ts:70-72` keeps only the first decision per application without warning.
5. The dashboard "focus" text says the user "can see recruiter workflows, decision prep, and most hiring-team notes" (`src/features/dashboard/server/get-dashboard-page-data.ts:64`) regardless of the actual role.

## Exercise

**Goal:** write a real review. **Check:** pick one finding above, write the review comment as you would on a PR (problem, impact, suggested change, test to add), and keep it under 120 words.
