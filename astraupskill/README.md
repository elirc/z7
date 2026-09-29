# Astra upskill: read-side hiring CRUD

This course follows one bounded change in the z7 hiring pipeline. The app is a Next 16.2.2 App Router project with a seeded TypeScript dataset, server page-data functions, and display components. It has no write workflow or database. The useful CRUD lesson is therefore the read side: assemble relations, project fields at a permission boundary, order records before formatting them, preserve the shared snapshot, and render an honest empty state.

Read the chapters in order. Chapter 01 maps the route-to-data path. Chapter 02 explains the contracts. Chapter 03 works through the actual change. Chapter 04 shows test and debugging strategy. Chapter 05 gives nine exercises; Chapter 06 gives matched solutions. Chapter 07 traces requests and proposes a future write command clearly marked as unimplemented. `VERIFICATION.md` contains repeatable local commands.

The checked-in tests exercise exported pure builders rather than a browser or a production service. They clone the `WorkspaceSnapshot`, supply users explicitly, and verify serialized compensation absence, raw timestamp ordering across month and year boundaries, invalid-date fallback, active application counts, null highlighted jobs, and non-mutation. This seam keeps the fixed demo user in the running app while making role cases deterministic in tests.

The original files are in `snapshots/`. Read them beside the changed files: `get-decisions-page-data.ts` originally copied compensation for every role, dashboard and interview functions sorted already formatted strings, and jobs counted historical applications. The formatter now returns `Unknown date` for invalid values. `jobs-screen.tsx` handles a missing highlighted job. Every source excerpt in the chapters names its actual path and whether it is runnable or explanatory.

Limitations are part of the lesson. `React.cache` shares the seeded object for a request; builders must not sort source arrays in place. The demo identity is the fixed `user_jordan`, and there is no tenant or session authorization. The repository is in memory and read-only. The proposed stage-change exercise describes checks and rollback expectations, but it is not implemented by this project.

## Pair this course with a write-side one

This is the **read half** of CRUD, and deliberately so: there is no database, no write workflow, no transaction and no validation boundary here. What you will learn is projection-time authorization, ordering by stored values, defensive formatting and honest empty states - all of it genuinely useful, none of it about persisting a record.

Do a write-side course before or after this one: ww5 (serialized multi-record writes with rollback), z1 (workflow authority and no-write assertions) or z3/customer-feedback-board (transactions and optimistic concurrency) all pair well. Exercise 7 in `05-PRACTICE.md` - the proposed stage-change command - is the bridge between them, and it is explicitly not implemented here.

## Prerequisites and time

You need TypeScript and React familiarity; no database, Next-specific or hiring-domain knowledge is assumed. Budget roughly: 01 map 20 min, 02 concepts 50 min, 03 worked change 45 min, 04 testing 50 min, 05 practice 2 hours, 06 solutions 40 min, 07 trace lab 40 min, VERIFICATION 15 min.

## Open the source while reading

Follow the [codebase map](01-CODEBASE-MAP.md), [concepts](02-CONCEPTS.md), [worked change](03-WORKED-CHANGE.md), [debugging guide](04-TESTING-AND-DEBUGGING.md), [practice](05-PRACTICE.md), [solutions](06-SOLUTIONS-AND-REVIEW.md), [trace lab](07-TRACE-LAB.md), and [verification](VERIFICATION.md). Compare the [actual regression suite](../src/features/shared/server/page-data.test.ts) with the [original decisions projection](snapshots/get-decisions-page-data-before.ts.txt). The tests added during review include every role, timezone offsets, equal timestamps, invalid instants, and historical-only stages.
