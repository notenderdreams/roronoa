/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, Calendar, Info, MapPin, Tag } from "lucide-react";
import { requireUser } from "@/lib/guards";
import { getMyReportByReportId } from "@/queries/reports";
import { formatCategoryLabel, getStatusMeta } from "@/lib/report-status";
import { ReportStatusBadge } from "@/components/ReportStatusBadge";
import { ReportLifecycleStepper, ReportStatusUpdatesList } from "@/components/ReportStatusTimeline";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface PageProps {
  params: Promise<{
    reportId: string;
  }>;
}

async function ReportStatusDetailContent({ params }: PageProps) {
  await requireUser();
  const { reportId } = await params;
  const report = await getMyReportByReportId(reportId);

  if (!report) {
    notFound();
  }

  const meta = getStatusMeta(report.status);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button asChild variant="outline" size="sm">
          <Link href="/my-reports">
            <ArrowLeft className="mr-1.5 h-3.5 w-3.5" />
            Back to My Reports
          </Link>
        </Button>
        <div className="flex items-center gap-2">
          <Badge
            variant={report.type === "LOST" ? "destructive" : "secondary"}
            className="text-xs uppercase"
          >
            {report.type} Report
          </Badge>
          <span className="font-mono font-semibold text-sm text-primary">{report.reportId}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left column: Item summary */}
        <Card className="lg:col-span-1">
          {report.imageUrl ? (
            <div className="h-56 w-full overflow-hidden rounded-t-lg bg-muted">
              <img src={report.imageUrl} alt={report.name} className="h-full w-full object-cover" />
            </div>
          ) : null}
          <CardHeader className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <ReportStatusBadge status={report.status} />
              <span className="font-mono text-xs text-muted-foreground">{report.reportId}</span>
            </div>
            <CardTitle className="text-lg">{report.name}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-xs">
            <p className="text-sm text-muted-foreground">{report.description}</p>

            <div className="space-y-2 rounded-md bg-muted/40 p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  <Tag className="h-3.5 w-3.5" />
                  Category
                </span>
                <span className="font-medium text-foreground">
                  {formatCategoryLabel(report.category)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  <MapPin className="h-3.5 w-3.5" />
                  {report.type === "FOUND" ? "Found at" : "Last seen"}
                </span>
                <span className="font-medium text-foreground">{report.location}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  <Calendar className="h-3.5 w-3.5" />
                  {report.type === "FOUND" ? "Found on" : "Lost on"}
                </span>
                <span className="font-medium text-foreground">
                  {new Date(report.incidentAt).toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 border-t pt-2">
                <span className="text-muted-foreground">Submitted</span>
                <span className="font-medium text-foreground">
                  {new Date(report.createdAt).toLocaleString()}
                </span>
              </div>
              {report.handedOverAt ? (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-muted-foreground">Handover confirmed</span>
                  <span className="font-medium text-foreground">
                    {new Date(report.handedOverAt).toLocaleString()}
                  </span>
                </div>
              ) : null}
            </div>
          </CardContent>
        </Card>

        {/* Right column: Current status, lifecycle progress, and update history */}
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle className="text-base">Current Status</CardTitle>
                <ReportStatusBadge status={report.status} />
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-foreground">{meta.description}</p>

              <ReportLifecycleStepper type={report.type} status={report.status} />

              <div className="flex items-start gap-2.5 rounded-md border bg-muted/30 p-3 text-xs">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <div>
                  <span className="font-semibold text-foreground">Next step: </span>
                  <span className="text-muted-foreground">{meta.nextStep}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Status Updates ({report.updates.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <ReportStatusUpdatesList updates={report.updates} />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default function ReportStatusDetailPage(props: PageProps) {
  return (
    <Suspense
      fallback={<p className="text-center text-sm text-muted-foreground">Loading report status…</p>}
    >
      <ReportStatusDetailContent {...props} />
    </Suspense>
  );
}
