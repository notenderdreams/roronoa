import { CATEGORY_LABELS } from "@/lib/schemas";

export type ReportType = "FOUND" | "LOST";

export type FoundReportStatus = "PENDING_HANDOVER" | "IN_CUSTODY" | "RETURNED";
export type LostReportStatus = "OPEN" | "MATCH_FOUND" | "RESOLVED" | "CLOSED";
export type AnyReportStatus = FoundReportStatus | LostReportStatus;

export type StatusTone = "amber" | "emerald" | "blue" | "slate";

export interface ReportStatusMeta {
  status: AnyReportStatus;
  label: string;
  description: string;
  nextStep: string;
  tone: StatusTone;
  stepIndex: number;
}

export interface ReportLifecycleStep {
  label: string;
  description: string;
}

export interface StatusUpdateEntry {
  id: string;
  action: string;
  title: string;
  detail: string;
  timestamp: Date;
}

export const REPORT_STATUS_META: Record<AnyReportStatus, ReportStatusMeta> = {
  PENDING_HANDOVER: {
    status: "PENDING_HANDOVER",
    label: "Pending Handover",
    description:
      "Report recorded. Waiting for physical drop-off at the campus administration office.",
    nextStep:
      "Bring the item and this Report ID to the campus administration office to confirm handover.",
    tone: "amber",
    stepIndex: 0,
  },
  IN_CUSTODY: {
    status: "IN_CUSTODY",
    label: "In Custody",
    description: "Physical item received and verified by campus administration.",
    nextStep:
      "No further action needed from you. Admins will match and return it to the rightful owner.",
    tone: "emerald",
    stepIndex: 1,
  },
  RETURNED: {
    status: "RETURNED",
    label: "Returned",
    description: "The item has been verified and returned to its rightful owner.",
    nextStep: "This found-item report is complete. Thank you for helping the campus community.",
    tone: "blue",
    stepIndex: 2,
  },
  OPEN: {
    status: "OPEN",
    label: "Searching",
    description: "Your lost report is active and being checked against items in campus custody.",
    nextStep:
      "We will update this status as soon as a matching item enters administrative custody.",
    tone: "amber",
    stepIndex: 0,
  },
  MATCH_FOUND: {
    status: "MATCH_FOUND",
    label: "Match Found",
    description: "A potential matching item is in administrative custody.",
    nextStep:
      "Visit the campus administration office with your student ID to verify ownership and collect it.",
    tone: "blue",
    stepIndex: 1,
  },
  RESOLVED: {
    status: "RESOLVED",
    label: "Resolved",
    description: "Ownership verified and your lost item has been returned.",
    nextStep: "This lost-item report is resolved.",
    tone: "emerald",
    stepIndex: 2,
  },
  CLOSED: {
    status: "CLOSED",
    label: "Closed",
    description: "This report has been closed and is no longer active.",
    nextStep: "Submit a new report if you still need assistance locating this item.",
    tone: "slate",
    stepIndex: 2,
  },
};

export const FOUND_LIFECYCLE_STEPS: ReportLifecycleStep[] = [
  { label: "Submitted", description: "Found report logged" },
  { label: "In Custody", description: "Admin confirmed handover" },
  { label: "Returned", description: "Returned to owner" },
];

export const LOST_LIFECYCLE_STEPS: ReportLifecycleStep[] = [
  { label: "Submitted", description: "Searching custody feed" },
  { label: "Match Found", description: "Pending verification" },
  { label: "Resolved", description: "Item returned" },
];

const AUDIT_ACTION_COPY: Record<string, { title: string; detail: string }> = {
  FOUND_REPORT_SUBMITTED: {
    title: "Found report submitted",
    detail: "Your found-item report was registered and queued for physical handover.",
  },
  HANDOVER_CONFIRMED: {
    title: "Physical handover confirmed",
    detail: "Campus administration verified receipt of the item into official custody.",
  },
  ITEM_RETURNED: {
    title: "Item returned to owner",
    detail: "Ownership was verified and the item was released from custody.",
  },
  LOST_REPORT_SUBMITTED: {
    title: "Lost report submitted",
    detail: "Your lost-item report was registered and is active for matching.",
  },
  MATCH_FOUND: {
    title: "Potential match found",
    detail: "An item matching your report is in administrative custody for verification.",
  },
  LOST_REPORT_RESOLVED: {
    title: "Report resolved",
    detail: "Ownership verification completed and the item was returned.",
  },
  LOST_REPORT_CLOSED: {
    title: "Report closed",
    detail: "This report was closed.",
  },
};

export function formatCategoryLabel(category: string): string {
  // stored categories are plain strings; show unknown ones as they are
  return (CATEGORY_LABELS as Record<string, string>)[category] ?? category.replace(/_/g, " ");
}

export function getStatusMeta(status: AnyReportStatus): ReportStatusMeta {
  return REPORT_STATUS_META[status];
}

export function getLifecycleSteps(
  type: ReportType,
  status: AnyReportStatus,
): ReportLifecycleStep[] {
  if (type === "FOUND") return FOUND_LIFECYCLE_STEPS;
  if (status === "CLOSED") {
    return [
      { label: "Submitted", description: "Report logged" },
      { label: "Review", description: "Checked by admin" },
      { label: "Closed", description: "Report closed" },
    ];
  }
  return LOST_LIFECYCLE_STEPS;
}

export function isActiveStatus(status: AnyReportStatus): boolean {
  return (
    status === "PENDING_HANDOVER" ||
    status === "OPEN" ||
    status === "IN_CUSTODY" ||
    status === "MATCH_FOUND"
  );
}

/**
 * Combines stored AuditEvent records with report lifecycle timestamps into
 * a deduplicated, newest-first list of user-facing status updates.
 */
export function buildStatusUpdates(params: {
  id: string;
  type: ReportType;
  createdAt: Date;
  handedOverAt?: Date | null;
  confirmedByName?: string | null;
  auditEvents: Array<{ id: string; action: string; createdAt: Date }>;
}): StatusUpdateEntry[] {
  const entries: StatusUpdateEntry[] = params.auditEvents.map((ev) => {
    const copy = AUDIT_ACTION_COPY[ev.action];
    const extraDetail =
      ev.action === "HANDOVER_CONFIRMED" && params.confirmedByName
        ? ` Confirmed by ${params.confirmedByName}.`
        : "";

    return {
      id: ev.id,
      action: ev.action,
      title: copy?.title ?? ev.action.replace(/_/g, " ").toLowerCase(),
      detail: `${copy?.detail ?? "Report status updated."}${extraDetail}`,
      timestamp: ev.createdAt,
    };
  });

  const submitAction = params.type === "FOUND" ? "FOUND_REPORT_SUBMITTED" : "LOST_REPORT_SUBMITTED";
  if (!entries.some((e) => e.action === submitAction)) {
    const copy = AUDIT_ACTION_COPY[submitAction];
    entries.push({
      id: `${params.id}-submitted`,
      action: submitAction,
      title: copy.title,
      detail: copy.detail,
      timestamp: params.createdAt,
    });
  }

  if (
    params.type === "FOUND" &&
    params.handedOverAt &&
    !entries.some((e) => e.action === "HANDOVER_CONFIRMED")
  ) {
    const copy = AUDIT_ACTION_COPY.HANDOVER_CONFIRMED;
    entries.push({
      id: `${params.id}-handover`,
      action: "HANDOVER_CONFIRMED",
      title: copy.title,
      detail: params.confirmedByName
        ? `${copy.detail} Confirmed by ${params.confirmedByName}.`
        : copy.detail,
      timestamp: params.handedOverAt,
    });
  }

  return entries.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
}
