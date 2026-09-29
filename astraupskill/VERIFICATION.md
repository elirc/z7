# Verification

Run these commands from the delivered project root. They do not require a database, migration, external service, browser, or production listener. Dependencies are installed from the committed `package-lock.json`.

```powershell
npm ci
npm test
npm run lint
npm run build
```

`npm test` runs `vitest run` and should report one file with **eight** tests. (The delivered evidence in `evidence/` records seven; an eighth was added afterwards to pin the paused-application policy described in `02-CONCEPTS.md`. Report the count your terminal prints, not the one in a log.) The tests use the actual page-data builders and the cached seeded repository, then clone input before applying test mutations. They cover authorized and restricted decision projection, January/December activity/interview ordering and a separate year-boundary case, invalid-date display fallback, active application counts, empty highlighted-job data, and source non-mutation.

`npm run lint` runs the project ESLint configuration. `npm run build` runs Next 16.2.2 production compilation, TypeScript validation, static page generation, and route listing. The `/api/workspace` route is a read-only GET handler. Do not run `next start` as evidence unless a bounded smoke test starts it with a timeout and kills it in a finally block.

The original source snapshots are under `astraupskill/snapshots/`. They preserve the six changed feature and formatter files byte-for-byte; package setup and the README are recorded in the delivery manifest. New files include `vitest.config.ts`, the test, and the nine course chapters. Portable command records and output are under `astraupskill/evidence`; each record distinguishes the command result from the behavior it actually exercised.

This TypeScript Next app has a deliberately bounded read-side scope. The repository is an in-memory seeded dataset and `React.cache` shares it per request. The current user is fixed to `user_jordan`; role fixtures in tests are explicit and do not provide real authentication, tenant isolation, or authorization middleware. Compensation projection is tested at the DTO boundary, while notes retain their original author/admin and visibility policy. The proposed stage-change command is unimplemented.

For a focused repeat, run `npx vitest run src/features/shared/server/page-data.test.ts --reporter=verbose`. That command executes the same suite without starting Next. To inspect the built route graph, use the final `npm run build` output; it should list the read-only `/api/workspace` route and the page routes. Keep generated `.next` output and `node_modules` out of the delivery manifest. The lockfile and source test are the reproducible inputs; generated output is evidence of a run, not application source.

## Recorded final results

All seven tests of the delivered suite passed in the [test output](evidence/root-test-01.log); the suite has since grown to eight. The [typecheck](evidence/root-typecheck-01.log), [lint](evidence/root-lint-02.log), and [production build](evidence/root-build-01.log) each returned zero. The build compiled the final application source; the expanded test file was then checked by the final TypeScript and lint runs. The [summary](evidence/results.json) records seven tests, not the number of commands. Earlier four-test evidence remains historical.

The role matrix covers all five declared roles. The date fixtures include two timezone offsets for equal instants, a different offset for a later instant, December/January across years, and invalid values. These are builder tests using actual formatting, not an HTTP authorization test. The empty component branch in `jobs-screen.tsx` was inspected in source; no browser rendering pass was performed and no component test exists, because the project does not install `@testing-library/react`. `buildJobsPageData` returning `highlightedJob: null` **is** tested; the JSX branch that consumes it is not. That gap is named in `04-TESTING-AND-DEBUGGING.md` with the one assertion that would close it.
