"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { ScanLine } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { confirmHandover, returnItem } from "@/actions/handover";

interface ConfirmHandoverButtonProps {
  reportId: string;
  itemName: string;
}

export function ConfirmHandoverButton({ reportId, itemName }: ConfirmHandoverButtonProps) {
  const [isPending, startTransition] = useTransition();

  const handleConfirm = () => {
    if (
      !confirm(
        `Confirm that you have physically received "${itemName}" (${reportId}) into administrative custody?`,
      )
    ) {
      return;
    }

    startTransition(async () => {
      try {
        const res = await confirmHandover({ reportId });
        if (res.success) {
          toast.success(`Handover confirmed! Report ${res.reportId} is now in custody.`);
        }
      } catch (err) {
        toast.error((err as Error).message || "Failed to confirm handover");
      }
    });
  };

  return (
    <Button size="sm" onClick={handleConfirm} disabled={isPending} className="whitespace-nowrap">
      {isPending ? "Confirming…" : "Confirm Receipt"}
    </Button>
  );
}

interface ReturnItemButtonProps {
  reportId: string;
  itemName: string;
}

export function ReturnItemButton({ reportId, itemName }: ReturnItemButtonProps) {
  const [isPending, startTransition] = useTransition();

  const handleReturn = () => {
    if (
      !confirm(`Mark "${itemName}" (${reportId}) as returned to its owner? This cannot be undone.`)
    ) {
      return;
    }

    startTransition(async () => {
      try {
        const res = await returnItem({ reportId });
        if (res.success) {
          toast.success(`Item ${res.reportId} marked as returned to owner.`);
        }
      } catch (err) {
        toast.error((err as Error).message || "Failed to mark item as returned.");
      }
    });
  };

  return (
    <Button
      size="sm"
      variant="outline"
      onClick={handleReturn}
      disabled={isPending}
      className="whitespace-nowrap text-[#b35a1c]"
    >
      {isPending ? "Marking…" : "Mark as Returned"}
    </Button>
  );
}

export function QuickConfirmBar() {
  const [reportIdInput, setReportIdInput] = useState("");
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const id = reportIdInput.trim().toUpperCase();
    if (!id) return;

    startTransition(async () => {
      try {
        const res = await confirmHandover({ reportId: id });
        if (res.success) {
          toast.success(`Handover confirmed! Report ${res.reportId} is now in custody.`);
          setReportIdInput("");
        }
      } catch (err) {
        toast.error((err as Error).message || "Could not confirm handover for this ID.");
      }
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="glass-panel flex flex-col gap-3 rounded-3xl p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
    >
      <div className="flex flex-1 items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-2xl border border-white/90 bg-gradient-to-br from-[#fff8f1] to-[#ffe0c4] text-[#f97316] shadow-[inset_0_-3px_0_rgba(90,84,74,0.08)]">
          <ScanLine className="size-5" aria-hidden />
        </span>
        <div>
          <h2 className="font-display font-semibold text-[#3d3831] text-base">
            Quick confirm by report ID
          </h2>
          <p className="font-semibold text-[#797267] text-xs">
            Directly confirm handover when a finder brings in an item with their reference code.
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Input
          placeholder="e.g. LF-2026-000001"
          value={reportIdInput}
          onChange={(e) => setReportIdInput(e.target.value)}
          disabled={isPending}
          className="h-10 w-52 font-mono text-sm uppercase"
        />
        <Button size="sm" type="submit" disabled={isPending || !reportIdInput.trim()}>
          {isPending ? "Confirming…" : "Confirm"}
        </Button>
      </div>
    </form>
  );
}
