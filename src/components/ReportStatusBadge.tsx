import { Badge } from "@/components/ui/badge";
import { getStatusMeta, type AnyReportStatus, type StatusTone } from "@/lib/report-status";

const TONE_BADGE_CLASSES: Record<StatusTone, string> = {
  amber: "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  emerald: "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  blue: "border-blue-500/40 bg-blue-500/10 text-blue-700 dark:text-blue-300",
  slate: "border-border bg-muted text-muted-foreground",
};

export function ReportStatusBadge({ status }: { status: AnyReportStatus }) {
  const meta = getStatusMeta(status);
  return (
    <Badge variant="outline" className={`text-[11px] font-medium ${TONE_BADGE_CLASSES[meta.tone]}`}>
      {meta.label}
    </Badge>
  );
}
