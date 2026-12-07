import { db } from "@/lib/db";
import { requireUser } from "@/lib/guards";
import { FOUND_REPORT_STATUSES, LOST_REPORT_STATUSES } from "@/lib/report-status";
import {
  fetchAuditEventsByEntity,
  mapFoundReport,
  mapLostReport,
  summarizeAndFilterReports,
  type MyReportsSummary,
  type UserReportItem,
} from "@/queries/report-helpers";

export type { MyReportsSummary, ReportReporter, UserReportItem } from "@/queries/report-helpers";

export async function getMyReports(params?: {
  type?: string;
  status?: string;
  search?: string;
}): Promise<{ reports: UserReportItem[]; summary: MyReportsSummary }> {
  const user = await requireUser();

  const [foundReports, lostReports] = await Promise.all([
    db.foundReport.findMany({
      where: { finderId: user.id, status: { in: FOUND_REPORT_STATUSES } },
      include: {
        confirmedBy: {
          select: { name: true },
        },
      },
      orderBy: { updatedAt: "desc" },
    }),
    db.lostReport.findMany({
      where: { ownerId: user.id, status: { in: LOST_REPORT_STATUSES } },
      orderBy: { updatedAt: "desc" },
    }),
  ]);

  const eventsByEntity = await fetchAuditEventsByEntity([
    ...foundReports.map((r) => r.id),
    ...lostReports.map((r) => r.id),
  ]);

  const allReports = await Promise.all([
    ...foundReports.map((r) => mapFoundReport(r, eventsByEntity.get(r.id) ?? [])),
    ...lostReports.map((r) => mapLostReport(r, eventsByEntity.get(r.id) ?? [])),
  ]);

  return summarizeAndFilterReports(allReports, lostReports.length, foundReports.length, params);
}

export async function getMyReportByReportId(reportId: string): Promise<UserReportItem | null> {
  const user = await requireUser();
  const normalizedId = reportId.trim().toUpperCase();
  if (!normalizedId) return null;

  const [found, lost] = await Promise.all([
    db.foundReport.findFirst({
      where: {
        reportId: normalizedId,
        finderId: user.id,
        status: { in: FOUND_REPORT_STATUSES },
      },
      include: {
        confirmedBy: {
          select: { name: true },
        },
      },
    }),
    db.lostReport.findFirst({
      where: {
        reportId: normalizedId,
        ownerId: user.id,
        status: { in: LOST_REPORT_STATUSES },
      },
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
