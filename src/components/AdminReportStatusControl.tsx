"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { updateReportStatus } from "@/actions/report-status";
import {
  getForwardStatuses,
  getStatusMeta,
  type AnyReportStatus,
  type ReportType,
} from "@/lib/report-status";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface AdminReportStatusControlProps {
  reportId: string;
  type: ReportType;
  currentStatus: AnyReportStatus;
}

export function AdminReportStatusControl({
  reportId,
  type,
  currentStatus,
}: AdminReportStatusControlProps) {
  const forwardStatuses = getForwardStatuses(type, currentStatus);
  const [selected, setSelected] = useState<string>("");
  const [isPending, startTransition] = useTransition();

  if (forwardStatuses.length === 0) {
    return (
      <p className="text-xs text-muted-foreground">
        Final status reached — no further forward updates.
      </p>
    );
  }

  function handleUpdate() {
    if (!selected) return;

    startTransition(async () => {
      try {
        const payload =
          type === "FOUND"
            ? { type: "FOUND" as const, reportId, status: selected as "IN_CUSTODY" }
            : {
                type: "LOST" as const,
                reportId,
                status: selected as "MATCH_FOUND" | "RESOLVED",
              };

        const res = await updateReportStatus(payload);
        if (res.success) {
          const nextLabel = getStatusMeta(res.status as AnyReportStatus).label;
          toast.success(`Updated ${res.reportId} status to "${nextLabel}".`);
          setSelected("");
        }
      } catch (err) {
        toast.error((err as Error).message || "Failed to update report status");
      }
    });
  }

  return (
    <div className="flex w-full items-center gap-2">
      <Select value={selected} onValueChange={setSelected} disabled={isPending}>
        <SelectTrigger size="sm" className="flex-1 text-xs">
          <SelectValue placeholder="Select next status…" />
        </SelectTrigger>
        <SelectContent>
          {forwardStatuses.map((statusOption) => (
            <SelectItem key={statusOption} value={statusOption} className="text-xs">
              {getStatusMeta(statusOption).label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Button
        size="sm"
        type="button"
        onClick={handleUpdate}
        disabled={isPending || !selected}
        className="whitespace-nowrap"
      >
        {isPending ? "Saving…" : "Update"}
      </Button>
    </div>
  );
}
