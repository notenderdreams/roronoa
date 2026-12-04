"use server";

import { revalidatePath } from "next/cache";
import { logAuditEvent } from "@/lib/audit";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/guards";
import { generateReportId } from "@/lib/report-id";
import { foundReportSchema, type FoundReportInput } from "@/lib/schemas";
import { assertImageExists } from "@/lib/storage";

export type CreateFoundReportResult = { reportId: string } | { error: string };

export async function createFoundReport(input: FoundReportInput): Promise<CreateFoundReportResult> {
  const user = await requireUser();
  const parsed = foundReportSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const data = parsed.data;

  if (data.imageKey) {
    // Keys are namespaced per user, so nobody can attach someone else's photo.
    const uploaded =
      data.imageKey.startsWith(`found/${user.id}/`) &&
      (await assertImageExists(data.imageKey).then(
        () => true,
        () => false,
      ));
    if (!uploaded) return { error: "The photo could not be verified. Upload it again." };
  }

  const reportId = await generateReportId();
  await db.$transaction(async (tx) => {
    const report = await tx.foundReport.create({
      data: { ...data, foundAt: new Date(data.foundAt), reportId, finderId: user.id },
    });
    await logAuditEvent(tx, {
      actorId: user.id,
      action: "FOUND_REPORT_SUBMITTED",
      entityId: report.id,
    });
  });

  revalidatePath("/my-reports");
  revalidatePath("/admin/handovers");
  return { reportId };
}
