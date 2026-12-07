"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const TYPE_OPTIONS = [
  { value: "ALL", label: "All Reports" },
  { value: "LOST", label: "Lost Items" },
  { value: "FOUND", label: "Found Items" },
] as const;

const STATUS_OPTIONS = [
  { value: "ALL", label: "All Statuses" },
  { value: "OPEN", label: "Searching" },
  { value: "MATCH_FOUND", label: "Match Found" },
  { value: "RESOLVED", label: "Resolved" },
  { value: "PENDING_HANDOVER", label: "Pending Handover" },
  { value: "IN_CUSTODY", label: "In Custody" },
] as const;

const chip =
  "rounded-full border px-3 py-1.5 font-display text-[11px] font-semibold transition-all";
const activeChip =
  "border-[#d35a0b] border-b-[3px] bg-gradient-to-b from-[#fb923c] to-[#f97316] text-[#2b1a0c] shadow-[inset_0_1px_0_rgba(255,255,255,0.5),0_8px_16px_-12px_rgba(249,115,22,0.8)]";
const idleChip =
  "border-white/70 bg-white/30 text-[#6b655b] hover:bg-white/60 hover:text-[#24211c]";

export function ReportStatusFilters({ basePath }: { basePath: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const currentType = searchParams.get("type") || "ALL";
  const currentStatus = searchParams.get("status") || "ALL";
  const currentSearch = searchParams.get("search") || "";

  const [search, setSearch] = useState(currentSearch);

  function applyFilters(nextType: string, nextStatus: string, nextSearch: string) {
    const params = new URLSearchParams();
    if (nextType && nextType !== "ALL") params.set("type", nextType);
    if (nextStatus && nextStatus !== "ALL") params.set("status", nextStatus);
    if (nextSearch.trim()) params.set("search", nextSearch.trim());

    startTransition(() => {
      const query = params.toString();
      router.push(query ? `${basePath}?${query}` : basePath);
    });
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    applyFilters(currentType, currentStatus, search);
  }

  function handleReset() {
    setSearch("");
    startTransition(() => {
      router.push(basePath);
    });
  }

  const hasActiveFilters = Boolean(
    currentSearch ||
    (currentType && currentType !== "ALL") ||
    (currentStatus && currentStatus !== "ALL"),
  );

  return (
    <div className="glass-panel space-y-3 rounded-3xl p-4 sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          {TYPE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => applyFilters(opt.value, currentStatus, search)}
              disabled={isPending}
              className={`${chip} ${currentType === opt.value ? activeChip : idleChip}`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSearchSubmit} className="flex flex-1 items-center gap-2 sm:max-w-md">
          <Input
            placeholder="Search report ID, item or location…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-10 text-sm"
            disabled={isPending}
          />
          <Button size="sm" type="submit" variant="secondary" disabled={isPending}>
            Search
          </Button>
          {hasActiveFilters && (
            <Button size="sm" variant="ghost" onClick={handleReset} type="button">
              Reset
            </Button>
          )}
        </form>
      </div>

      <div className="flex flex-wrap items-center gap-1.5 border-t border-white/60 pt-3">
        <span className="mr-1 font-display text-[10px] font-semibold uppercase tracking-[0.12em] text-[#8a8377]">
          Status
        </span>
        {STATUS_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => applyFilters(currentType, opt.value, search)}
            disabled={isPending}
            className={`${chip} px-2.5 py-1 text-[10px] ${
              currentStatus === opt.value ? activeChip : idleChip
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}
