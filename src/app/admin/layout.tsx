import { Suspense } from "react";
import { requireAdmin } from "@/lib/guards";
import { AdminNav } from "@/components/AdminNav";

async function ProtectedAdmin({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  return (
    <div className="relative isolate min-h-screen overflow-hidden bg-muted/20 font-body text-[#3d3831]">
      <div
        aria-hidden
        className="pointer-events-none absolute -left-40 top-24 -z-10 size-[28rem] rounded-full bg-white/60 blur-[110px]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-40 top-1/3 -z-10 size-[26rem] rounded-full bg-[#f97316]/10 blur-[110px]"
      />
      <AdminNav user={admin} />
      <main className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6">{children}</main>
    </div>
  );
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <p className="p-8 text-center text-sm text-muted-foreground">Checking authorization…</p>
      }
    >
      <ProtectedAdmin>{children}</ProtectedAdmin>
    </Suspense>
  );
}
