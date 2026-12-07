import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/guards";
import { FOUND_REPORT_STATUSES, LOST_REPORT_STATUSES } from "@/lib/report-status";
import {
  fetchAuditEventsByEntity,
  mapFoundReport,
  mapLostReport,
  summarizeAndFilterReports,
  type MyReportsSummary,
  type UserReportItem,
} from "@/queries/report-helpers";

export async function getAdminReports(params?: {
  type?: string;
  status?: string;
  search?: string;
}): Promise<{ reports: UserReportItem[]; summary: MyReportsSummary }> {
  await requireAdmin();

  const [foundReports, lostReports] = await Promise.all([
    db.foundReport.findMany({
      where: { status: { in: FOUND_REPORT_STATUSES } },
      include: {
        confirmedBy: { select: { name: true } },
        finder: { select: { name: true, email: true, studentId: true } },
      },
      orderBy: { updatedAt: "desc" },
    }),
    db.lostReport.findMany({
      where: { status: { in: LOST_REPORT_STATUSES } },
      include: {
        owner: { select: { name: true, email: true, studentId: true } },
      },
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
