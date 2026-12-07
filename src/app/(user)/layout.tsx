import { Suspense } from "react";
import { requireUser } from "@/lib/guards";
import { UserNav } from "@/components/UserNav";

async function ProtectedUser({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  return (
    <div className="min-h-screen bg-muted/20">
      <UserNav user={user} />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">{children}</main>
    </div>
  );
}

export default function UserLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <p className="p-8 text-center text-sm text-muted-foreground">Loading your workspace…</p>
      }
    >
      <ProtectedUser>{children}</ProtectedUser>
    </Suspense>
  );
}
