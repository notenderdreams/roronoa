/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { Suspense } from "react";
import { FileText } from "lucide-react";
import { requireAdmin } from "@/lib/guards";
import { getAdminReports } from "@/queries/admin-reports";
import { formatCategoryLabel } from "@/lib/report-status";
import { AdminReportStatusControl } from "@/components/AdminReportStatusControl";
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

async function AdminReportsContent({ searchParams }: PageProps) {
  await requireAdmin();
  const { type, status, search } = await searchParams;
  const { reports, summary } = await getAdminReports({ type, status, search });

  const hasFilters = Boolean(search || (type && type !== "ALL") || (status && status !== "ALL"));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight">Manage Report Statuses</h1>
            <Badge variant="secondary" className="font-mono text-xs">
              {reports.length} {reports.length === 1 ? "report" : "reports"}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            View all submitted lost and found reports and advance each item forward to its next
            status.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button asChild variant="outline" size="sm">
            <Link href="/admin/handovers">Pending Handovers</Link>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link href="/admin/inventory">Found Inventory</Link>
          </Button>
        </div>
      </div>

      {/* Summary metrics */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Total Reports</p>
            <p className="mt-1 font-bold text-2xl">{summary.total}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Lost / Found</p>
            <p className="mt-1 font-bold text-2xl">
              {summary.lostCount}{" "}
              <span className="text-sm font-normal text-muted-foreground">/</span>{" "}
              {summary.foundCount}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Needs Action</p>
            <p className="mt-1 font-bold text-2xl text-amber-600 dark:text-amber-400">
              {summary.awaitingActionCount}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Completed</p>
            <p className="mt-1 font-bold text-2xl text-emerald-600 dark:text-emerald-400">
              {summary.completedCount}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Suspense fallback={null}>
        <ReportStatusFilters basePath="/admin/reports" />
      </Suspense>

      {/* Report Cards */}
      {reports.length === 0 ? (
        <Card className="flex flex-col items-center justify-center p-12 text-center">
          <div className="rounded-full bg-muted p-4">
            <FileText className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="mt-4 font-semibold text-lg">No reports found</h3>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            {hasFilters
              ? "No reports match your active filters. Try resetting your search or status filter."
              : "No lost or found reports have been submitted yet."}
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {reports.map((report) => (
            <Card key={report.id} className="flex flex-col justify-between overflow-hidden">
              <div>
                {report.imageUrl ? (
                  <div className="relative h-44 w-full overflow-hidden bg-muted">
                    <img
                      src={report.imageUrl}
                      alt={report.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="flex h-28 w-full items-center justify-center bg-muted/50 text-xs text-muted-foreground">
                    No image uploaded
                  </div>
                )}

                <CardHeader className="space-y-2 pb-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Badge
                        variant={report.type === "LOST" ? "destructive" : "secondary"}
                        className="text-[10px] uppercase tracking-wider"
                      >
                        {report.type}
                      </Badge>
                      <span className="font-mono font-semibold text-xs text-primary">
                        {report.reportId}
                      </span>
                    </div>
                    <ReportStatusBadge status={report.status} />
                  </div>
                  <h2 className="line-clamp-1 font-semibold text-base">{report.name}</h2>
                </CardHeader>

                <CardContent className="space-y-3 text-xs">
                  <p className="line-clamp-2 text-muted-foreground">{report.description}</p>

                  <div className="space-y-1 rounded-md bg-muted/40 p-2.5">
                    <div className="flex justify-between gap-2">
                      <span className="text-muted-foreground">Category:</span>
                      <span className="font-medium text-foreground">
                        {formatCategoryLabel(report.category)}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-muted-foreground">
                        {report.type === "FOUND" ? "Found at:" : "Last seen:"}
                      </span>
                      <span className="truncate font-medium text-foreground">
                        {report.location}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-muted-foreground">
                        {report.type === "FOUND" ? "Found date:" : "Lost date:"}
                      </span>
                      <span className="font-medium text-foreground">
                        {new Date(report.incidentAt).toLocaleDateString()}
                      </span>
                    </div>
                    {report.reporter ? (
                      <div className="flex justify-between gap-2 border-t border-muted pt-1">
                        <span className="text-muted-foreground">
                          {report.type === "FOUND" ? "Finder:" : "Owner:"}
                        </span>
                        <span className="truncate font-medium text-foreground">
                          {report.reporter.name} ({report.reporter.studentId})
                        </span>
                      </div>
                    ) : null}
                  </div>

                  <div className="rounded-md border bg-card p-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[11px] uppercase tracking-wide text-muted-foreground">
                        Latest Update
                      </span>
                      <time className="font-mono text-[10px] text-muted-foreground">
                        {new Date(report.latestUpdate.timestamp).toLocaleString()}
                      </time>
                    </div>
                    <p className="mt-1 font-medium text-foreground">{report.latestUpdate.title}</p>
                  </div>
                </CardContent>
              </div>

              <CardFooter className="flex-col items-stretch gap-2 border-t bg-muted/10 pt-3">
                <span className="text-[11px] font-medium text-muted-foreground">
                  Manual Status Update
                </span>
                <AdminReportStatusControl
                  key={`${report.id}-${report.status}`}
                  reportId={report.reportId}
                  type={report.type}
                  currentStatus={report.status}
                />
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

export default function AdminReportsPage(props: PageProps) {
  return (
    <Suspense
      fallback={<p className="text-center text-sm text-muted-foreground">Loading reports…</p>}
    >
      <AdminReportsContent {...props} />
    </Suspense>
  );
}
