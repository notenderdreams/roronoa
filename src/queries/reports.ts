import { db } from "@/lib/db";
import { requireUser } from "@/lib/guards";
import { getPresignedViewUrl } from "@/lib/storage";
import {
  buildStatusUpdates,
  type AnyReportStatus,
  type ReportType,
  type StatusUpdateEntry,
} from "@/lib/report-status";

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

type ReportAuditInput = Array<{ id: string; action: string; createdAt: Date }>;

async function mapFoundReport(
  r: {
    id: string;
    reportId: string;
    name: string;
    category: string;
    description: string;
    location: string;
    foundAt: Date;
    imageKey: string | null;
    status: AnyReportStatus;
    handedOverAt: Date | null;
    confirmedBy: { name: string } | null;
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
    status: r.status,
    handedOverAt: r.handedOverAt,
    confirmedByName,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
    latestUpdate: updates[0],
    updates,
  };
}

async function mapLostReport(
  r: {
    id: string;
    reportId: string;
    name: string;
    category: string;
    description: string;
    location: string;
    lostAt: Date;
    imageKey: string | null;
    status: AnyReportStatus;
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
    status: r.status,
    handedOverAt: null,
    confirmedByName: null,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
    latestUpdate: updates[0],
    updates,
  };
}

export async function getMyReports(params?: {
  type?: string;
  status?: string;
  search?: string;
}): Promise<{ reports: UserReportItem[]; summary: MyReportsSummary }> {
  const user = await requireUser();

  const [foundReports, lostReports] = await Promise.all([
    db.foundReport.findMany({
      where: { finderId: user.id },
      include: {
        confirmedBy: {
          select: { name: true },
        },
      },
      orderBy: { updatedAt: "desc" },
    }),
    db.lostReport.findMany({
      where: { ownerId: user.id },
      orderBy: { updatedAt: "desc" },
    }),
  ]);

  const entityIds = [...foundReports.map((r) => r.id), ...lostReports.map((r) => r.id)];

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

  const allReports: UserReportItem[] = await Promise.all([
    ...foundReports.map((r) => mapFoundReport(r, eventsByEntity.get(r.id) ?? [])),
    ...lostReports.map((r) => mapLostReport(r, eventsByEntity.get(r.id) ?? [])),
  ]);

  allReports.sort(
    (a, b) => b.latestUpdate.timestamp.getTime() - a.latestUpdate.timestamp.getTime(),
  );

  const summary: MyReportsSummary = {
    total: allReports.length,
    lostCount: lostReports.length,
    foundCount: foundReports.length,
    awaitingActionCount: allReports.filter(
      (r) => r.status === "PENDING_HANDOVER" || r.status === "MATCH_FOUND",
    ).length,
    completedCount: allReports.filter(
      (r) => r.status === "RETURNED" || r.status === "RESOLVED" || r.status === "CLOSED",
    ).length,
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
        r.category.toLowerCase().includes(q),
    );
  }

  return { reports: filtered, summary };
}

export async function getMyReportByReportId(reportId: string): Promise<UserReportItem | null> {
  const user = await requireUser();
  const normalizedId = reportId.trim().toUpperCase();
  if (!normalizedId) return null;

  const [found, lost] = await Promise.all([
    db.foundReport.findFirst({
      where: { reportId: normalizedId, finderId: user.id },
      include: {
        confirmedBy: {
          select: { name: true },
        },
      },
    }),
    db.lostReport.findFirst({
      where: { reportId: normalizedId, ownerId: user.id },
    }),
  ]);

  const record = found ?? lost;
  if (!record) return null;

  const auditEvents = await db.auditEvent.findMany({
    where: { entityId: record.id },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      action: true,
      createdAt: true,
    },
  });

  if (found) return mapFoundReport(found, auditEvents);
  if (lost) return mapLostReport(lost, auditEvents);
  return null;
}
