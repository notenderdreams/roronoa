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
  { value: "RETURNED", label: "Returned" },
  { value: "CLOSED", label: "Closed" },
] as const;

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
    <div className="space-y-3 rounded-lg border bg-card p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          {TYPE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => applyFilters(opt.value, currentStatus, search)}
              disabled={isPending}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                currentType === opt.value
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSearchSubmit} className="flex flex-1 items-center gap-2 sm:max-w-md">
          <Input
            placeholder="Search by report ID, item name, or location…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-9 text-sm"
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

      <div className="flex flex-wrap items-center gap-1.5 border-t pt-3">
        <span className="mr-1 text-xs text-muted-foreground">Status:</span>
        {STATUS_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => applyFilters(currentType, opt.value, search)}
            disabled={isPending}
            className={`rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors ${
              currentStatus === opt.value
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:bg-muted/80"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}
