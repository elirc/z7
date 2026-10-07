# Future Extension Risks

Initial risks to watch:
- permissions becoming scattered across UI and backend
- workflow rules hard-coded in controllers
- activity timeline generated inconsistently
- interview scheduling modeled too loosely
- notes and decisions lacking auditability
- tables and filters becoming tightly coupled to API response shapes

Current implementation-specific risks (confirmed in this clone):
- **Whole-dataset joins.** `getWorkspaceSnapshot` builds every application record with all related rows on every request (`src/features/shared/server/hiring-service.ts:38-86`). Pagination or a database will force per-page queries; plan the repository interface before adding them.
- **Static user.** `src/features/shared/server/current-user.ts:5` hard-codes the actor; every mapper assumes a non-null user.
- **Unfiltered pages.** Only notes and decisions apply role rules; dashboard, jobs, candidates and interviews show everything (see `07-auth-and-permissions-notes.md`).
- **Role-definition drift.** "Leadership" in `permissions.ts:8-10` and compensation access in `:12-18` disagree about coordinators and hiring managers.
- **Read-only domain.** There are no writes, so stage transitions, decisions and activity events have no enforcement code yet; the first write path must add transition rules and append activity events in the same operation.
- Page mappers may grow too large if filtering and pagination are added without refactoring.
- The typed in-repo dataset could tempt future contributors to skip the repository boundary.
- Shared UI could still become a junk drawer if feature-specific components move there too quickly.
- Activity events are still seed data, not write-side domain events.

## Exercise

**Goal:** plan the first write. **Check:** design a `moveApplicationStage(applicationId, nextStage, actor)` service: list the allowed transitions you would encode (using `ApplicationStage`, `src/features/shared/types/hiring.ts:10-19`), the permission it needs, and the `ActivityEvent` it must append (`kind: "stage_changed"`, `:56-63`).
</content>
