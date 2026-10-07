# Backend Services Notes

Backend baseline:
- Next.js server runtime for initial version
- feature-first server code placement where practical
- minimal shared infrastructure modules for cross-cutting concerns such as auth, database access, and common utilities
- validation at transport boundaries

Current direction:
- feature-local server code may live alongside feature modules
- shared infrastructure can live in small root-level support folders such as `src/lib/*` when it is clearly cross-feature

Implemented server layers:

### Shared repository layer
- `src/features/shared/server/hiring-repository.ts` (one cached function, `:5`)

Responsibility:
- provide raw data access
- hide the current storage choice from page-specific code

### Shared service layer
- `src/features/shared/server/hiring-service.ts` (snapshot join `:38-86`, label and tone helpers `:88-130`)
- `src/features/shared/server/permissions.ts` (`:8-50`)
- `src/features/shared/server/current-user.ts` (`:5-16`)

Responsibility:
- create enriched application records
- provide labels and shared derived logic
- centralize role/visibility decisions

### Feature server mappers
- `src/features/dashboard/server/*`
- `src/features/jobs/server/*`
- `src/features/candidates/server/*`
- `src/features/interviews/server/*`
- `src/features/notes/server/*`
- `src/features/decisions/server/*`

Responsibility:
- take shared service data
- shape page-specific view models
- keep feature display concerns out of shared infrastructure

Risk to watch:
- feature-first layouts can accidentally duplicate important rules if shared concerns are not intentionally extracted

Current backend teaching point:
- the shared service layer should know the domain
- the feature mapper should know the page
- the UI should not know how to join records

Notes on the current code:
- There is no `src/lib/*` folder and no validation layer yet; all server code lives under `src/features/*/server`.
- Five of six mappers expose a pure `build*PageData(currentUser, snapshot)` alongside the async loader (for example `src/features/jobs/server/get-jobs-page-data.ts:11-20`); that split is what makes them testable. The notes mapper does not (`src/features/notes/server/get-notes-page-data.ts:9-51`).

Exercise: **Goal:** apply the split. **Check:** extract `buildNotesPageData(currentUser, snapshot)` from the notes loader and add one test that counts `hiddenCount` for an interviewer.
