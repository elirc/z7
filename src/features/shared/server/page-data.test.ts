import { describe, expect, it } from "vitest";

import { getHiringDataset } from "@/features/shared/server/hiring-repository";
import { buildDashboardPageData } from "@/features/dashboard/server/get-dashboard-page-data";
import { buildDecisionsPageData } from "@/features/decisions/server/get-decisions-page-data";
import { buildInterviewsPageData } from "@/features/interviews/server/get-interviews-page-data";
import { buildJobsPageData } from "@/features/jobs/server/get-jobs-page-data";
import { getWorkspaceSnapshot } from "@/features/shared/server/hiring-service";
import { formatDate, formatDateTime } from "@/features/shared/lib/formatters";
import type { User } from "@/features/shared/types/hiring";
import type { WorkspaceSnapshot } from "@/features/shared/server/hiring-service";

const recruiter: User = {
  id: "test-recruiter",
  name: "Test Recruiter",
  role: "recruiter",
  title: "Recruiter",
  team: "Talent",
};
const interviewer: User = {
  ...recruiter,
  id: "test-interviewer",
  role: "interviewer",
};

async function snapshotClone() {
  return structuredClone(await getWorkspaceSnapshot()) as WorkspaceSnapshot;
}

describe("read page data boundaries", () => {
  it("projects compensation only for authorized roles", async () => {
    const snapshot = await snapshotClone();
    const allowed = buildDecisionsPageData(recruiter, snapshot);
    const restricted = buildDecisionsPageData(interviewer, snapshot);

    expect(JSON.stringify(allowed)).toContain("$165k-$180k");
    expect(JSON.stringify(restricted)).not.toContain("$165k-$180k");
    expect(restricted.decisions.every((decision) => !("compensationBand" in decision))).toBe(true);
  });

  it("sorts raw activity and interview timestamps before formatting", async () => {
    const snapshot = await snapshotClone();
    const [first, second] = snapshot.applicationRecords.flatMap((record) => record.activity);
    first.createdAt = "2026-01-02T10:00:00.000Z";
    second.createdAt = "2026-12-02T10:00:00.000Z";
    for (const record of snapshot.applicationRecords) record.activity = [];
    snapshot.applicationRecords[0].activity.push(
      first,
      second,
      { ...first, id: "invalid-date", createdAt: "not-a-date" },
    );
    const dashboard = buildDashboardPageData(recruiter, snapshot);
    const firstIndex = dashboard.recentActivity.findIndex((item) => item.id === first.id);
    const secondIndex = dashboard.recentActivity.findIndex((item) => item.id === second.id);
    expect(firstIndex).toBeGreaterThanOrEqual(0);
    expect(secondIndex).toBeGreaterThanOrEqual(0);
    expect(secondIndex).toBeLessThan(firstIndex);
    expect(dashboard.recentActivity.at(-1)?.when).toBe("Unknown date");

    const interviewSnapshot = await snapshotClone();
    const [one, two] = interviewSnapshot.applicationRecords.flatMap((record) => record.interviews);
    one.scheduledAt = "2026-12-01T10:00:00.000Z";
    two.scheduledAt = "2026-01-01T10:00:00.000Z";
    const interviews = buildInterviewsPageData(recruiter, interviewSnapshot).schedule;
    expect(interviews.some((item) => item.id === one.id)).toBe(true);
    expect(interviews.some((item) => item.id === two.id)).toBe(true);
    expect(interviews.findIndex((item) => item.id === two.id)).toBeLessThan(
      interviews.findIndex((item) => item.id === one.id),
    );
  });

  it("counts active applications and renders an empty highlighted-job state", async () => {
    const snapshot = await snapshotClone();
    const firstJob = snapshot.jobs[0];
    const related = snapshot.applicationRecords.filter((record) => record.job.id === firstJob.id);
    related[0].application.status = "active";
    related[1].application.status = "hired";
    const jobs = buildJobsPageData(recruiter, snapshot);
    expect(jobs.jobRows.find((row) => row.id === firstJob.id)?.activeApplications).toBe(
      related.filter((record) => record.application.status === "active").length,
    );

    const empty: WorkspaceSnapshot = { users: [], jobs: [], applicationRecords: [] };
    expect(buildJobsPageData(recruiter, empty).highlightedJob).toBeNull();
  });

  it("does not mutate the cached shared snapshot while assembling pages", async () => {
    const snapshot = await snapshotClone();
    const rawBefore = structuredClone(await getHiringDataset());
    const before = structuredClone(snapshot);
    buildDashboardPageData(recruiter, snapshot);
    buildDecisionsPageData(recruiter, snapshot);
    buildInterviewsPageData(recruiter, snapshot);
    buildJobsPageData(recruiter, snapshot);
    expect(snapshot).toEqual(before);
    expect(await getHiringDataset()).toEqual(rawBefore);
  });

  it("applies the complete compensation role matrix before serialization", async () => {
    const snapshot = await snapshotClone();
    expect(snapshot.applicationRecords.some((record) => record.decision?.compensationBand)).toBe(true);
    for (const role of ["admin", "recruiter", "hiring_manager", "interviewer", "coordinator"] as const) {
      const result = buildDecisionsPageData({ ...recruiter, role }, snapshot);
      const allowed = ["admin", "recruiter", "hiring_manager"].includes(role);
      expect(result.decisions.length).toBeGreaterThan(0);
      for (const row of result.decisions) expect(Object.hasOwn(row, "compensationBand")).toBe(allowed);
    }
  });

  it("orders offsets, year boundaries, ties and invalid instants through both complete builders", async () => {
    const snapshot = await snapshotClone();
    const event = snapshot.applicationRecords.flatMap((record) => record.activity)[0];
    const interview = snapshot.applicationRecords.flatMap((record) => record.interviews)[0];
    expect(event).toBeDefined();
    expect(interview).toBeDefined();
    const timestamps = [
      ["older-year", "2025-12-31T23:59:59Z"],
      ["tie-b", "2026-04-01T12:00:00Z"],
      ["later-offset", "2026-04-01T08:00:00-05:00"],
      ["invalid-b", "invalid"],
      ["tie-a", "2026-04-01T08:00:00-04:00"],
      ["invalid-a", "invalid"],
    ];
    for (const record of snapshot.applicationRecords) { record.activity = []; record.interviews = []; }
    snapshot.applicationRecords[0].activity = timestamps.map(([id, createdAt]) => ({ ...event, id, createdAt }));
    snapshot.applicationRecords[0].interviews = timestamps.map(([id, scheduledAt]) => ({ ...interview, id, scheduledAt }));
    const activity = buildDashboardPageData(recruiter, snapshot).recentActivity;
    const schedule = buildInterviewsPageData(recruiter, snapshot).schedule;
    expect(activity.map((item) => item.id)).toEqual(["later-offset", "tie-b", "tie-a", "older-year", "invalid-b", "invalid-a"]);
    expect(schedule.map((item) => item.id)).toEqual(["older-year", "tie-a", "tie-b", "later-offset", "invalid-a", "invalid-b"]);
    expect(activity.slice(-2).map((item) => item.when)).toEqual(["Unknown date", "Unknown date"]);
    expect(schedule.slice(-2).map((item) => item.scheduledAt)).toEqual(["Unknown date", "Unknown date"]);
  });

  it("excludes historical-only stages and provides complete empty job data", async () => {
    const snapshot = await snapshotClone();
    const job = snapshot.jobs[0];
    const related = snapshot.applicationRecords.filter((record) => record.job.id === job.id);
    expect(related.length).toBeGreaterThan(1);
    for (const record of related) { record.application.status = "rejected"; record.application.stage = "offer"; }
    related[0].application.status = "active";
    related[0].application.stage = "applied";
    const row = buildJobsPageData(recruiter, snapshot).jobRows.find((item) => item.id === job.id)!;
    expect(row.activeApplications).toBe(1);
    expect(row.openStages).toHaveLength(1);
    expect(row.bottleneck).toBe(related[0].application.nextStep);
    const empty = buildJobsPageData(recruiter, { users: [], jobs: [], applicationRecords: [] });
    expect(empty.summary.map((item) => item.value)).toEqual([0, 0, 0]);
    expect(empty.jobRows).toEqual([]);
    expect(empty.highlightedJob).toBeNull();
    expect(formatDate("invalid")).toBe("Unknown date");
    expect(formatDateTime("invalid")).toBe("Unknown date");
  });
  it("excludes paused applications from the active pipeline count", async () => {
    // PRODUCT DECISION (recorded 2026-09): "active pipeline" means
    // application.status === "active" only. A paused application still belongs to
    // the job but does not count toward activeApplications, openStages or the
    // bottleneck line. ApplicationStatus also allows withdrawn/rejected/hired,
    // which are unambiguously finished. If product decides that a paused
    // candidate is still in the pipeline, change get-jobs-page-data.ts AND this
    // test together - do not silently widen the filter.
    const snapshot = await snapshotClone();
    const job = snapshot.jobs[0];
    const related = snapshot.applicationRecords.filter((record) => record.job.id === job.id);
    expect(related.length).toBeGreaterThan(1);
    for (const record of related) record.application.status = "withdrawn";
    related[0].application.status = "active";
    related[1].application.status = "paused";
    const row = buildJobsPageData(recruiter, snapshot).jobRows.find((item) => item.id === job.id)!;
    expect(row.activeApplications).toBe(1);
    expect(row.bottleneck).toBe(related[0].application.nextStep);
  });
});
