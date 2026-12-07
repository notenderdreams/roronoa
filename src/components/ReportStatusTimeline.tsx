import { CheckCircle2, Clock } from "lucide-react";
import {
  getLifecycleSteps,
  getStatusMeta,
  type AnyReportStatus,
  type ReportType,
  type StatusUpdateEntry,
} from "@/lib/report-status";

export function ReportLifecycleStepper({
  type,
  status,
}: {
  type: ReportType;
  status: AnyReportStatus;
}) {
  const steps = getLifecycleSteps(type);
  const meta = getStatusMeta(status);

  return (
    <div className={`grid gap-2 ${steps.length === 2 ? "grid-cols-2" : "grid-cols-3"}`}>
      {steps.map((step, index) => {
        const isCompleted = index < meta.stepIndex || meta.stepIndex === steps.length - 1;
        const isCurrent = index === meta.stepIndex;

        return (
          <div
            key={step.label}
            className={`rounded-md border p-3 transition-colors ${
              isCurrent
                ? "border-primary bg-primary/5"
                : isCompleted
                  ? "border-emerald-500/30 bg-emerald-500/5"
                  : "border-border bg-muted/30 opacity-70"
            }`}
          >
            <div className="flex items-center gap-1.5">
              {isCompleted && !isCurrent ? (
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <Clock
                  className={`h-3.5 w-3.5 ${isCurrent ? "text-primary" : "text-muted-foreground"}`}
                />
              )}
              <span className="font-semibold text-xs">{step.label}</span>
            </div>
            <p className="mt-1 text-[11px] text-muted-foreground">{step.description}</p>
          </div>
        );
      })}
    </div>
  );
}

export function ReportStatusUpdatesList({ updates }: { updates: StatusUpdateEntry[] }) {
  return (
    <ol className="space-y-4">
      {updates.map((update, idx) => {
        const isLatest = idx === 0;
        return (
          <li key={update.id} className="relative flex gap-3 pl-1">
            <div className="flex flex-col items-center">
              <span
                className={`mt-1 h-2.5 w-2.5 rounded-full ${
                  isLatest ? "bg-primary ring-4 ring-primary/15" : "bg-muted-foreground/40"
                }`}
              />
              {idx < updates.length - 1 && <span className="mt-1 w-px flex-1 bg-border" />}
            </div>
            <div className="flex-1 pb-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-medium text-sm">{update.title}</p>
                <time className="font-mono text-xs text-muted-foreground">
                  {new Date(update.timestamp).toLocaleString()}
                </time>
              </div>
              <p className="mt-0.5 text-xs text-muted-foreground">{update.detail}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
