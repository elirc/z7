import { formatDateTime } from "@/features/shared/lib/formatters";
import { getCurrentUser } from "@/features/shared/server/current-user";
import {
  getRoleLabel,
  getStageLabel,
  getWorkspaceSnapshot,
} from "@/features/shared/server/hiring-service";
import type { User } from "@/features/shared/types/hiring";
import type { WorkspaceSnapshot } from "@/features/shared/server/hiring-service";

export async function getDashboardPageData() {
  const [currentUser, snapshot] = await Promise.all([
    getCurrentUser(),
    getWorkspaceSnapshot(),
  ]);

  return buildDashboardPageData(currentUser, snapshot);
}

function compareTimestampsDesc(
  left: { timestamp: string; id: string },
  right: { timestamp: string; id: string },
) {
  const leftTime = Date.parse(left.timestamp);
  const rightTime = Date.parse(right.timestamp);
  const leftInvalid = Number.isNaN(leftTime);
  const rightInvalid = Number.isNaN(rightTime);

  if (leftInvalid !== rightInvalid) return leftInvalid ? 1 : -1;
  if (!leftInvalid && leftTime !== rightTime) return rightTime - leftTime;
  return right.id.localeCompare(left.id);
}

export function buildDashboardPageData(currentUser: User, snapshot: WorkspaceSnapshot) {
  const stageGroups = snapshot.applicationRecords.reduce<Record<string, number>>(
    (groups, record) => {
      groups[record.application.stage] =
        (groups[record.application.stage] ?? 0) + 1;
      return groups;
    },
    {},
  );
  const recentActivity = snapshot.applicationRecords
    .flatMap((record) =>
      record.activity.map((event) => ({
        id: event.id,
        title: event.title,
        detail: event.detail,
        timestamp: event.createdAt,
        role: record.job.title,
      })),
    )
    .sort(compareTimestampsDesc)
    .slice(0, 6)
    .map(({ timestamp, ...item }) => ({
      ...item,
      when: formatDateTime(timestamp),
    }));

  return {
    currentUser: {
      name: currentUser.name,
      roleLabel: getRoleLabel(currentUser.role),
      focus: "This demo user can see recruiter workflows, decision prep, and most hiring-team notes.",
    },
    metrics: [
      {
        label: "Open roles",
        value: snapshot.jobs.filter((job) => job.status === "open").length,
        detail: "Active roles that still need pipeline attention.",
      },
      {
        label: "Active applications",
        value: snapshot.applicationRecords.filter(
          (record) => record.application.status === "active",
        ).length,
        detail: "Applications currently moving through the funnel.",
      },
      {
        label: "Upcoming interviews",
        value: snapshot.applicationRecords
          .flatMap((record) => record.interviews)
          .filter((interview) => interview.status === "scheduled").length,
        detail: "Scheduled sessions that still need coordination or feedback.",
      },
      {
        label: "Decision queue",
        value: snapshot.applicationRecords.filter((record) => record.decision).length,
        detail: "Applications with decision-state work still in play.",
      },
    ],
    stageOverview: Object.entries(stageGroups).map(([stage, count]) => ({
      stage: getStageLabel(stage as Parameters<typeof getStageLabel>[0]),
      count,
    })),
    attentionItems: snapshot.applicationRecords.slice(0, 4).map((record) => ({
      id: record.application.id,
      candidate: record.candidate.name,
      role: record.job.title,
      stage: getStageLabel(record.application.stage),
      nextStep: record.application.nextStep,
      dueAt: formatDateTime(record.application.nextStepDueAt),
    })),
    recentActivity,
  };
}
