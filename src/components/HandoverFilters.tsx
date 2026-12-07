"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CATEGORY_LABELS, ITEM_CATEGORIES } from "@/lib/schemas";

const chip =
  "rounded-full border px-3 py-1.5 font-display text-[11px] font-semibold transition-all";
const activeChip =
  "border-[#d35a0b] border-b-[3px] bg-gradient-to-b from-[#fb923c] to-[#f97316] text-[#2b1a0c] shadow-[inset_0_1px_0_rgba(255,255,255,0.5),0_8px_16px_-12px_rgba(249,115,22,0.8)]";
const idleChip =
  "border-white/70 bg-white/30 text-[#6b655b] hover:bg-white/60 hover:text-[#24211c]";

export function HandoverFilters({ basePath }: { basePath: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const currentSearch = searchParams.get("search") || "";
  const currentCategory = searchParams.get("category") || "ALL";

  const [search, setSearch] = useState(currentSearch);

  function applyFilters(newSearch: string, newCategory: string) {
    const params = new URLSearchParams();
    if (newSearch.trim()) params.set("search", newSearch.trim());
    if (newCategory && newCategory !== "ALL") params.set("category", newCategory);

    startTransition(() => {
      const query = params.toString();
      router.push(query ? `${basePath}?${query}` : basePath);
    });
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    applyFilters(search, currentCategory);
  }

  function handleCategoryChange(cat: string) {
    applyFilters(search, cat);
  }

  function handleReset() {
    setSearch("");
    startTransition(() => {
      router.push(basePath);
    });
  }

  const hasActiveFilters = Boolean(currentSearch || (currentCategory && currentCategory !== "ALL"));

  return (
    <div className="glass-panel flex flex-col gap-3 rounded-3xl p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
      <form onSubmit={handleSearchSubmit} className="flex flex-1 items-center gap-2">
        <Input
          placeholder="Search name, report ID, student ID or location…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="h-10 max-w-md text-sm"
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

      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => handleCategoryChange("ALL")}
          className={`${chip} ${currentCategory === "ALL" ? activeChip : idleChip}`}
        >
          All
        </button>
        {ITEM_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => handleCategoryChange(cat)}
            className={`${chip} ${currentCategory === cat ? activeChip : idleChip}`}
          >
            {CATEGORY_LABELS[cat]}
          </button>
        ))}
      </div>
    </div>
  );
}
