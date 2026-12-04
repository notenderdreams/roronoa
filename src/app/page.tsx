import { Suspense } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SignOutButton } from "@/components/AuthForms";
import { getSession } from "@/lib/guards";
import { db } from "@/lib/db";

async function AdminStats() {
  const [pending, inCustody, returned] = await Promise.all([
    db.foundReport.count({ where: { status: "PENDING_HANDOVER" } }),
    db.foundReport.count({ where: { status: "IN_CUSTODY" } }),
    db.foundReport.count({ where: { status: "RETURNED" } }),
  ]);

  return (
    <div className="grid grid-cols-3 gap-3 w-full text-center mt-2">
      <Link
        href="/admin/handovers"
        className="rounded-lg border bg-muted/40 p-3 hover:bg-muted/70 transition-colors"
      >
        <p className="text-2xl font-bold text-amber-600 dark:text-amber-400">{pending}</p>
        <p className="text-[11px] text-muted-foreground mt-0.5">Pending</p>
      </Link>
      <Link
        href="/admin/inventory"
        className="rounded-lg border bg-muted/40 p-3 hover:bg-muted/70 transition-colors"
      >
        <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{inCustody}</p>
        <p className="text-[11px] text-muted-foreground mt-0.5">In Custody</p>
      </Link>
      <div className="rounded-lg border bg-muted/40 p-3">
        <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{returned}</p>
        <p className="text-[11px] text-muted-foreground mt-0.5">Returned</p>
      </div>
    </div>
  );
}

async function Who() {
  const session = await getSession();

  if (!session) {
    return (
      <div className="flex flex-col items-center gap-4">
        <p className="text-muted-foreground text-sm">
          Please log in or create an account with your campus email to get started.
        </p>
        <div className="flex gap-3">
          <Button asChild>
            <Link href="/login">Log in</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/register">Register</Link>
          </Button>
        </div>
      </div>
    );
  }

  const isAdmin = session.user.role === "admin";

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="flex items-center gap-2">
        <p className="text-sm">
          Signed in as <strong>{session.user.name}</strong> ({session.user.email})
        </p>
        <Badge variant={isAdmin ? "default" : "secondary"}>{session.user.role || "user"}</Badge>
      </div>

      {isAdmin && (
        <Suspense fallback={<div className="h-16 w-full rounded-lg bg-muted/40 animate-pulse" />}>
          <AdminStats />
        </Suspense>
      )}

      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button asChild>
          <Link href="/found/new">Report found item</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/my-reports">My Reports</Link>
        </Button>

        {isAdmin ? (
          <>
            <Button asChild variant="outline">
              <Link href="/admin/handovers">Pending Handovers</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/admin/inventory">Found Inventory Feed</Link>
            </Button>
          </>
        ) : null}

        <SignOutButton />
      </div>
    </div>
  );
}

const steps = [
  "Report what you found and mark the spot on the campus map.",
  "Hand the item to an administrator and quote your report number.",
  "Follow its status until it is back with its owner.",
];

export default function Home() {
  return (
    <main className="mx-auto grid w-full max-w-5xl flex-1 content-center gap-12 px-5 py-12 sm:px-8 lg:grid-cols-2 lg:gap-20">
      <div>
        <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
          Roronoa
        </p>
        <h1 className="mt-3 text-4xl leading-[1.1] tracking-tight sm:text-5xl">
          Campus lost &amp; found
        </h1>
        <ol className="mt-8 space-y-4 text-sm leading-relaxed text-muted-foreground">
          {steps.map((step, i) => (
            <li key={step} className="grid grid-cols-[1.5rem_1fr]">
              <span className="font-mono tabular-nums text-foreground">{i + 1}</span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </div>

      <div className="self-center rounded-xl border bg-card p-6">
        <Suspense fallback={<p className="text-center text-sm">Loading session…</p>}>
          <Who />
        </Suspense>
      </div>
    </main>
  );
}
