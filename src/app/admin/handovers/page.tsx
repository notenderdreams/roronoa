/* eslint-disable @next/next/no-img-element */
import { formatCategoryLabel } from "@/lib/report-status";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, PackageCheck, ScanLine, Sparkles } from "lucide-react";
import { getPendingHandovers } from "@/queries/handover";
import { requireAdmin } from "@/lib/guards";
import { ConfirmHandoverButton, QuickConfirmBar } from "@/components/HandoverActions";
import { HandoverFilters } from "@/components/HandoverFilters";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface PageProps {
  searchParams: Promise<{
    search?: string;
    category?: string;
  }>;
}

async function PendingHandoversContent({ searchParams }: PageProps) {
  await requireAdmin();
  const { search, category } = await searchParams;
  const items = await getPendingHandovers({ search, category });

  return (
    <div className="space-y-5">
      <section className="glass-panel flex flex-col gap-4 rounded-3xl p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/45 px-3 py-1.5 font-display text-[10px] font-semibold uppercase tracking-[0.14em] text-[#a34510] shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]">
            <Sparkles className="size-3.5 text-[#f97316]" aria-hidden />
            Custody intake
          </span>
          <div className="mt-2 flex flex-wrap items-center gap-2.5">
            <h1 className="font-display text-4xl font-bold tracking-[-0.03em] text-[#24211c]">
              Pending Handovers
            </h1>
            <Badge variant="secondary">
              {items.length} {items.length === 1 ? "item" : "items"}
            </Badge>
          </div>
          <p className="mt-1 max-w-2xl font-semibold text-[#797267] text-sm">
            Items reported by campus finders, waiting for physical receipt and verification at the
            administration office.
          </p>
        </div>
        <Button asChild variant="outline" size="sm" className="self-start sm:self-auto">
          <Link href="/admin/inventory">
            View Confirmed Inventory
            <ArrowRight className="size-3.5" aria-hidden />
          </Link>
        </Button>
      </section>

      <QuickConfirmBar />

      <Suspense fallback={null}>
        <HandoverFilters basePath="/admin/handovers" />
      </Suspense>

      {items.length === 0 ? (
        <Card className="flex flex-col items-center justify-center px-6 py-14 text-center">
          <div className="grid size-20 place-items-center rounded-3xl border border-white/80 bg-gradient-to-br from-[#fff8f1] to-[#ffe0c4] shadow-[inset_0_-4px_0_rgba(90,84,74,0.08)]">
            <PackageCheck className="size-9 text-[#f97316]" aria-hidden />
          </div>
          <h2 className="mt-5 font-display text-2xl font-bold text-[#24211c]">All clear!</h2>
          <p className="mt-2 max-w-md font-semibold text-[#797267] text-sm leading-relaxed">
            {search || (category && category !== "ALL")
              ? "No items match your active search filter. Try clearing your filters."
              : "Every reported found item is already in custody. New handovers will land here."}
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <Card key={item.id} className="justify-between pt-0">
              <div>
                {item.imageUrl ? (
                  <div className="relative h-48 w-full overflow-hidden bg-muted">
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="flex h-32 w-full items-center justify-center bg-white/25 font-display text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8a8377]">
                    <ScanLine className="mr-2 size-4 text-[#f97316]" aria-hidden />
                    No image uploaded
                  </div>
                )}

                <CardHeader className="space-y-1.5 pb-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono font-semibold text-[11px] tracking-wide text-[#b35a1c]">
                      {item.reportId}
                    </span>
                    <Badge variant="outline">{formatCategoryLabel(item.category)}</Badge>
                  </div>
                  <h2 className="line-clamp-1 font-display text-xl font-semibold text-[#24211c]">
                    {item.name}
                  </h2>
                </CardHeader>

                <CardContent className="space-y-3 text-xs">
                  <p className="line-clamp-2 font-semibold text-[#797267]">{item.description}</p>

                  <div className="glass-inset space-y-2 rounded-2xl p-3">
                    <div className="flex justify-between gap-3">
                      <span className="font-semibold text-[#8a8377]">Found at</span>
                      <span className="text-right font-semibold text-[#3d3831]">
                        {item.location}
                      </span>
                    </div>
                    <div className="flex justify-between gap-3">
                      <span className="font-semibold text-[#8a8377]">Found date</span>
                      <span className="font-semibold text-[#3d3831]">
                        {new Date(item.foundAt).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex justify-between gap-3">
                      <span className="font-semibold text-[#8a8377]">Finder</span>
                      <span className="text-right font-semibold text-[#3d3831]">
                        {item.finder.name} ({item.finder.studentId})
                      </span>
                    </div>
                  </div>
                </CardContent>
              </div>

              <CardFooter className="pt-3">
                <div className="flex w-full items-center justify-between gap-2">
                  <Badge
                    variant="outline"
                    className="border-[#f97316]/30 bg-[#fff1e6]/70 text-[#a34510]"
                  >
                    Pending Handover
                  </Badge>
                  <ConfirmHandoverButton reportId={item.reportId} itemName={item.name} />
                </div>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

export default function PendingHandoversPage(props: PageProps) {
  return (
    <Suspense
      fallback={
        <div className="glass-panel mx-auto h-96 max-w-4xl animate-pulse rounded-3xl motion-reduce:animate-none" />
      }
    >
      <PendingHandoversContent {...props} />
    </Suspense>
  );
}
