/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { Suspense } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock3,
  FileText,
  MapPin,
  Search,
  Sparkles,
} from "lucide-react";
import { requireUser } from "@/lib/guards";
import { getMyReports } from "@/queries/reports";
import { formatCategoryLabel, getStatusMeta } from "@/lib/report-status";
import { ReportStatusBadge } from "@/components/ReportStatusBadge";
import { ReportStatusFilters } from "@/components/ReportStatusFilters";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";

interface PageProps {
  searchParams: Promise<{
    type?: string;
    status?: string;
    search?: string;
  }>;
}

async function MyReportsContent({ searchParams }: PageProps) {
  await requireUser();
  const { type, status, search } = await searchParams;
  const { reports, summary } = await getMyReports({ type, status, search });

  const hasFilters = Boolean(search || (type && type !== "ALL") || (status && status !== "ALL"));

  const metrics = [
    {
      label: "Total submitted",
      value: summary.total,
      icon: FileText,
      tone: "bg-gradient-to-br from-[#fbfaf7] to-[#dfdbd3] text-[#6d675d]",
    },
    {
      label: "Lost / Found",
      value: `${summary.lostCount} / ${summary.foundCount}`,
      icon: Search,
      tone: "bg-gradient-to-br from-[#fbfaf7] to-[#dfdbd3] text-[#6d675d]",
    },
    {
      label: "Needs attention",
      value: summary.awaitingActionCount,
      icon: Clock3,
      tone: "bg-gradient-to-br from-[#fff8f0] to-[#ffe0c4] text-[#f97316]",
    },
    {
      label: "Completed",
      value: summary.completedCount,
      icon: CheckCircle2,
      tone: "bg-gradient-to-br from-[#fff8f0] to-[#ffe0c4] text-[#b35a1c]",
    },
  ];

  return (
    <div className="space-y-5">
      <section className="glass-panel flex flex-col gap-4 rounded-3xl p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/45 px-3 py-1.5 font-display text-[10px] font-semibold uppercase tracking-[0.14em] text-[#a34510] shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]">
            <Sparkles className="size-3.5 text-[#f97316]" aria-hidden />
            Your activity
          </span>
          <div className="mt-2 flex flex-wrap items-center gap-2.5">
            <h1 className="font-display text-4xl font-bold tracking-[-0.03em] text-[#24211c]">
              My Reports
            </h1>
            <Badge variant="secondary">{reports.length} shown</Badge>
          </div>
          <p className="mt-1 max-w-2xl font-semibold text-[#797267] text-sm">
            Track the live status and progress updates for all lost and found items you have
            submitted.
          </p>
        </div>
        <Button asChild variant="outline" size="sm" className="self-start sm:self-auto">
          <Link href="/">
            <ArrowLeft className="size-3.5" aria-hidden />
            Back to Home
          </Link>
        </Button>
      </section>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {metrics.map((metric) => (
          <div key={metric.label} className="glass-soft rounded-3xl p-4">
            <span
              className={`grid size-9 place-items-center rounded-xl border border-white/90 shadow-[inset_0_-2px_0_rgba(90,84,74,0.08)] ${metric.tone}`}
            >
              <metric.icon className="size-4" aria-hidden />
            </span>
            <p className="mt-3 font-display text-3xl font-bold leading-none text-[#24211c]">
              {metric.value}
            </p>
            <p className="mt-1.5 font-display text-[10px] font-semibold uppercase tracking-[0.12em] text-[#8a8377]">
              {metric.label}
            </p>
          </div>
        ))}
      </div>

      <Suspense fallback={null}>
        <ReportStatusFilters basePath="/my-reports" />
      </Suspense>

      {reports.length === 0 ? (
        <Card className="flex flex-col items-center justify-center px-6 py-14 text-center">
          <div className="grid size-20 place-items-center rounded-3xl border border-white/80 bg-gradient-to-br from-[#fff8f1] to-[#ffe0c4] shadow-[inset_0_-4px_0_rgba(90,84,74,0.08)]">
            <FileText className="size-9 text-[#f97316]" aria-hidden />
          </div>
          <h2 className="mt-5 font-display text-2xl font-bold text-[#24211c]">
            No reports here yet
          </h2>
          <p className="mt-2 max-w-md font-semibold text-[#797267] text-sm leading-relaxed">
            {hasFilters
              ? "No reports match your active filters. Try resetting your search or status filter."
              : "You haven't submitted any lost or found item reports yet. Found something? Start a report and make someone's day."}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            {hasFilters ? (
              <Button asChild>
                <Link href="/my-reports">Clear filters</Link>
              </Button>
            ) : null}
            <Button asChild variant={hasFilters ? "outline" : "default"}>
              <Link href="/found/new">
                Report a found item
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </Button>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {reports.map((report) => {
            const meta = getStatusMeta(report.status);
            return (
              <Card key={report.id} className="justify-between pt-0">
                <div>
                  {report.imageUrl ? (
                    <div className="relative h-44 w-full overflow-hidden bg-muted">
                      <img
                        src={report.imageUrl}
                        alt={report.name}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ) : null}

                  <CardHeader className="space-y-2 pb-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge
                          variant={report.type === "LOST" ? "destructive" : "secondary"}
                          className="text-[10px] uppercase tracking-wider"
                        >
                          {report.type}
                        </Badge>
                        <span className="font-mono font-semibold text-[11px] text-[#b35a1c]">
                          {report.reportId}
                        </span>
                      </div>
                      <ReportStatusBadge status={report.status} />
                    </div>
                    <h2 className="line-clamp-1 font-display text-xl font-semibold text-[#24211c]">
                      {report.name}
                    </h2>
                  </CardHeader>

                  <CardContent className="space-y-3 text-xs">
                    <p className="line-clamp-2 font-semibold text-[#797267]">
                      {report.description}
                    </p>

                    <div className="glass-inset space-y-2 rounded-2xl p-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[#8a8377]">Category</span>
                        <span className="font-display font-semibold text-[#3d3831]">
                          {formatCategoryLabel(report.category)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-1 font-semibold text-[#8a8377]">
                          <MapPin className="h-3 w-3" aria-hidden />
                          {report.type === "FOUND" ? "Found at" : "Last seen"}
                        </span>
                        <span className="truncate font-semibold text-[#3d3831]">
                          {report.location}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-1 font-semibold text-[#8a8377]">
                          <Calendar className="h-3 w-3" aria-hidden />
                          {report.type === "FOUND" ? "Found date" : "Lost date"}
                        </span>
                        <span className="font-semibold text-[#3d3831]">
                          {new Date(report.incidentAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    <div className="glass-inset rounded-2xl p-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display font-semibold text-[10px] uppercase tracking-wide text-[#8a8377]">
                          Latest update
                        </span>
                        <time className="font-mono text-[10px] font-semibold text-[#8a8377]">
                          {new Date(report.latestUpdate.timestamp).toLocaleDateString()}
                        </time>
                      </div>
                      <p className="mt-1 font-display font-semibold text-sm text-[#3d3831]">
                        {report.latestUpdate.title}
                      </p>
                      <p className="mt-0.5 line-clamp-2 font-semibold text-[#797267]">
                        {meta.nextStep}
                      </p>
                    </div>
                  </CardContent>
                </div>

                <CardFooter className="pt-3">
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="font-semibold text-[#8a8377] text-[11px]">
                      {report.updates.length}{" "}
                      {report.updates.length === 1 ? "status update" : "status updates"}
                    </span>
                    <Button asChild size="sm" variant="outline">
                      <Link href={`/my-reports/${report.reportId}`}>
                        View updates
                        <ArrowRight className="size-3.5" aria-hidden />
                      </Link>
                    </Button>
                  </div>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function MyReportsPage(props: PageProps) {
  return (
    <Suspense
      fallback={
        <div className="glass-panel mx-auto h-96 max-w-4xl animate-pulse rounded-3xl motion-reduce:animate-none" />
      }
    >
      <MyReportsContent {...props} />
    </Suspense>
  );
}
