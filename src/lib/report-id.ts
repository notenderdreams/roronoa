import { db } from "@/lib/db";

/**
 * Generates a human-readable unique report ID in the format LF-YYYY-000001
 * backed by a PostgreSQL sequence.
 */
export async function generateReportId(prefix = "LF"): Promise<string> {
  const year = new Date().getFullYear();
  const result = await db.$queryRaw<{ nextval: bigint }[]>`
    SELECT nextval('found_report_seq') AS nextval
  `;
  const num = String(result[0].nextval).padStart(6, "0");
  return `${prefix}-${year}-${num}`;
}
