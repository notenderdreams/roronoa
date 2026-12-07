"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/guards";
import { logAuditEvent } from "@/lib/audit";
import { getForwardStatuses, getStatusMeta, type AnyReportStatus } from "@/lib/report-status";
import { updateReportStatusSchema, type UpdateReportStatusInput } from "@/lib/schemas";

const LOST_STATUS_AUDIT_ACTION = {
  MATCH_FOUND: "MATCH_FOUND",
  RESOLVED: "LOST_REPORT_RESOLVED",
} as const;

function assertForwardTransition(
  type: "FOUND" | "LOST",
  currentStatus: AnyReportStatus,
  nextStatus: AnyReportStatus,
) {
  const allowedForward = getForwardStatuses(type, currentStatus);
  if (!allowedForward.includes(nextStatus)) {
    const currentLabel = getStatusMeta(currentStatus).label;
    const nextLabel = getStatusMeta(nextStatus).label;
    throw new Error(
      `Cannot update status from "${currentLabel}" to "${nextLabel}". Only forward status updates are allowed.`,
    );
  }
}

export async function updateReportStatus(input: UpdateReportStatusInput) {
  // 1. Authorization guard
  const admin = await requireAdmin();

  // 2. Validate input schema
  const parsed = updateReportStatusSchema.parse(input);

  // 3. Perform forward-only status update and audit log inside a single transaction
  const updated = await db.$transaction(async (tx) => {
    if (parsed.type === "FOUND") {
      const report = await tx.foundReport.findUnique({
        where: { reportId: parsed.reportId },
      });

      if (!report) {
        throw new Error(`Found report "${parsed.reportId}" was not found.`);
      }

      assertForwardTransition("FOUND", report.status as AnyReportStatus, parsed.status);

      const result = await tx.foundReport.update({
        where: { id: report.id },
        data: {
          status: "IN_CUSTODY",
          handedOverAt: report.handedOverAt ?? new Date(),
          confirmedById: report.confirmedById ?? admin.id,
        },
      });

      await logAuditEvent(tx, {
        actorId: admin.id,
        action: "HANDOVER_CONFIRMED",
        entityId: report.id,
      });

      return result;
    }

    const report = await tx.lostReport.findUnique({
      where: { reportId: parsed.reportId },
    });

    if (!report) {
      throw new Error(`Lost report "${parsed.reportId}" was not found.`);
    }

    assertForwardTransition("LOST", report.status as AnyReportStatus, parsed.status);

    const result = await tx.lostReport.update({
      where: { id: report.id },
      data: { status: parsed.status },
    });

    const auditAction =
      LOST_STATUS_AUDIT_ACTION[parsed.status as keyof typeof LOST_STATUS_AUDIT_ACTION];

    await logAuditEvent(tx, {
      actorId: admin.id,
      action: auditAction,
      entityId: report.id,
    });

    return result;
  });

  // 4. Revalidate affected admin and user pages
  revalidatePath("/admin/reports");
  revalidatePath("/admin/handovers");
  revalidatePath("/admin/inventory");
  revalidatePath("/my-reports");
  revalidatePath(`/my-reports/${updated.reportId}`);
  revalidatePath("/");

  // 5. Return compact result
  return {
    success: true,
    reportId: updated.reportId,
    status: updated.status,
  };
}
