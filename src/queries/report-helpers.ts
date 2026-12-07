import { db } from "@/lib/db";
import { getPresignedViewUrl } from "@/lib/storage";
import {
  buildStatusUpdates,
  type AnyReportStatus,
  type FoundReportStatus,
  type LostReportStatus,
  type ReportType,
  type StatusUpdateEntry,
} from "@/lib/report-status";

export interface ReportReporter {
  name: string;
  email: string;
  studentId: string;
}

export interface UserReportItem {
  id: string;
  reportId: string;
  type: ReportType;
  name: string;
  category: string;
  description: string;
  location: string;
  incidentAt: Date;
  imageUrl: string | null;
  status: AnyReportStatus;
  handedOverAt: Date | null;
  confirmedByName: string | null;
  reporter: ReportReporter | null;
  createdAt: Date;
  updatedAt: Date;
  latestUpdate: StatusUpdateEntry;
  updates: StatusUpdateEntry[];
}

export interface MyReportsSummary {
  total: number;
  lostCount: number;
  foundCount: number;
  awaitingActionCount: number;
  completedCount: number;
}

export type ReportAuditInput = Array<{ id: string; action: string; createdAt: Date }>;

export async function mapFoundReport(
  r: {
    id: string;
    reportId: string;
    name: string;
    category: string;
    description: string;
    location: string;
    foundAt: Date;
    imageKey: string | null;
    status: string;
    handedOverAt: Date | null;
    confirmedBy: { name: string } | null;
    finder?: ReportReporter | null;
    createdAt: Date;
    updatedAt: Date;
  },
  auditEvents: ReportAuditInput,
): Promise<UserReportItem> {
  const confirmedByName = r.confirmedBy?.name ?? null;
  const updates = buildStatusUpdates({
    id: r.id,
    type: "FOUND",
    createdAt: r.createdAt,
    handedOverAt: r.handedOverAt,
    confirmedByName,
    auditEvents,
  });
  return {
    id: r.id,
    reportId: r.reportId,
    type: "FOUND",
    name: r.name,
    category: r.category,
    description: r.description,
    location: r.location,
    incidentAt: r.foundAt,
    imageUrl: await getPresignedViewUrl(r.imageKey),
    status: r.status as FoundReportStatus,
    handedOverAt: r.handedOverAt,
    confirmedByName,
    reporter: r.finder ?? null,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
    latestUpdate: updates[0],
    updates,
  };
}

export async function mapLostReport(
  r: {
    id: string;
    reportId: string;
    name: string;
    category: string;
    description: string;
    location: string;
    lostAt: Date;
    imageKey: string | null;
    status: string;
    owner?: ReportReporter | null;
    createdAt: Date;
    updatedAt: Date;
  },
  auditEvents: ReportAuditInput,
): Promise<UserReportItem> {
  const updates = buildStatusUpdates({
    id: r.id,
    type: "LOST",
    createdAt: r.createdAt,
    auditEvents,
  });
  return {
    id: r.id,
    reportId: r.reportId,
    type: "LOST",
    name: r.name,
    category: r.category,
    description: r.description,
    location: r.location,
    incidentAt: r.lostAt,
    imageUrl: await getPresignedViewUrl(r.imageKey),
    status: r.status as LostReportStatus,
    handedOverAt: null,
    confirmedByName: null,
    reporter: r.owner ?? null,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
    latestUpdate: updates[0],
    updates,
  };
}

export async function fetchAuditEventsByEntity(entityIds: string[]) {
  const auditEvents =
    entityIds.length > 0
      ? await db.auditEvent.findMany({
          where: { entityId: { in: entityIds } },
          orderBy: { createdAt: "desc" },
          select: {
            id: true,
            action: true,
            entityId: true,
            createdAt: true,
          },
        })
      : [];

  const eventsByEntity = new Map<string, ReportAuditInput>();
  for (const ev of auditEvents) {
    const existing = eventsByEntity.get(ev.entityId);
    if (existing) {
      existing.push(ev);
    } else {
      eventsByEntity.set(ev.entityId, [ev]);
    }
  }
  return eventsByEntity;
}

export function summarizeAndFilterReports(
  allReports: UserReportItem[],
  lostCount: number,
  foundCount: number,
  params?: { type?: string; status?: string; search?: string },
): { reports: UserReportItem[]; summary: MyReportsSummary } {
  allReports.sort(
    (a, b) => b.latestUpdate.timestamp.getTime() - a.latestUpdate.timestamp.getTime(),
  );

  const summary: MyReportsSummary = {
    total: allReports.length,
    lostCount,
    foundCount,
    awaitingActionCount: allReports.filter(
      (r) => r.status === "PENDING_HANDOVER" || r.status === "MATCH_FOUND",
    ).length,
    completedCount: allReports.filter((r) => r.status === "IN_CUSTODY" || r.status === "RESOLVED")
      .length,
  };

  let filtered = allReports;

  if (params?.type && params.type !== "ALL") {
    filtered = filtered.filter((r) => r.type === params.type);
  }

  if (params?.status && params.status !== "ALL") {
    filtered = filtered.filter((r) => r.status === params.status);
  }

  if (params?.search && params.search.trim()) {
    const q = params.search.trim().toLowerCase();
    filtered = filtered.filter(
      (r) =>
        r.reportId.toLowerCase().includes(q) ||
        r.name.toLowerCase().includes(q) ||
        r.location.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q) ||
        (r.reporter?.name.toLowerCase().includes(q) ?? false) ||
        (r.reporter?.studentId.toLowerCase().includes(q) ?? false),
    );
  }

  return { reports: filtered, summary };
}
