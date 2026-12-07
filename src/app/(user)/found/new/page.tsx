import { Suspense } from "react";
import type { Metadata } from "next";
import { ShieldCheck, Sparkles, UserRound } from "lucide-react";
import { FoundForm } from "@/components/FoundForm";
import { requireUser } from "@/lib/guards";

export const metadata: Metadata = { title: "Report a found item" };

const steps = [
  "Describe the item and choose its category.",
  "Mark roughly where you found it on the map.",
  "Hand the item to an administrator and quote the report number you receive.",
];

async function NewFoundReportContent() {
  const user = await requireUser();
  const initial = user.name.trim().slice(0, 1).toUpperCase() || "U";

  return (
    <div className="mx-auto grid w-full max-w-6xl gap-7 py-3 lg:grid-cols-[19rem_1fr] lg:gap-10 lg:py-8">
      <aside className="stagger lg:sticky lg:top-24 lg:self-start">
        <div className="glass-panel rounded-3xl p-5 sm:p-6">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/45 px-3 py-1.5 font-display text-[10px] font-semibold uppercase tracking-[0.14em] text-[#a34510] shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]">
            <Sparkles className="size-3.5 text-[#f97316]" aria-hidden />
            Found something?
          </span>

          <h1 className="mt-3 font-display text-4xl font-bold leading-[1.02] tracking-[-0.03em] text-[#24211c]">
            Report a found item
          </h1>
          <p className="mt-3 font-semibold text-[#797267] text-sm leading-relaxed">
            A few quick details and the item can start its journey home.
          </p>

          <ol className="mt-6 space-y-2.5">
            {steps.map((step, i) => (
              <li
                key={step}
                className="glass-inset flex gap-3 rounded-2xl p-3 text-sm font-semibold leading-relaxed text-[#5f5a51]"
              >
                <span className="grid size-8 shrink-0 place-items-center rounded-xl border border-white/90 bg-gradient-to-br from-[#fff8f1] to-[#ffe1c7] font-display text-[11px] font-semibold text-[#b35a1c] shadow-[inset_0_-2px_0_rgba(90,84,74,0.08)]">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>

          <div className="glass-inset mt-6 flex items-center gap-3 rounded-2xl p-3.5">
            <span className="grid size-10 shrink-0 place-items-center rounded-2xl border border-white/60 bg-gradient-to-br from-[#4d4942] to-[#24211c] font-display text-base font-bold text-white shadow-[inset_0_-3px_0_rgba(0,0,0,0.22)]">
              {initial}
            </span>
            <div className="min-w-0">
              <p className="flex items-center gap-1.5 font-display text-[11px] font-semibold uppercase tracking-[0.1em] text-[#8a8377]">
                <UserRound className="size-3" aria-hidden />
                Reporting as
              </p>
              <p className="truncate font-display text-sm font-semibold text-[#3d3831]">
                {user.name}
              </p>
              <p className="font-mono text-[11px] font-semibold text-[#8a8377]">
                {String(user.studentId)}
              </p>
            </div>
          </div>

          <p className="mt-4 flex items-center gap-1.5 font-semibold text-[11px] text-[#857e72]">
            <ShieldCheck className="size-3.5 text-[#a45a26]" aria-hidden />
            Private photos. Verified handovers.
          </p>
        </div>
      </aside>

      <div className="blur-in [--delay:200ms]">
        <div className="glass-panel rounded-3xl p-4 sm:p-7">
          <FoundForm />
        </div>
      </div>
    </div>
  );
}

export default function NewFoundReportPage() {
  return (
    <Suspense
      fallback={
        <div className="glass-panel mx-auto h-96 max-w-3xl animate-pulse rounded-3xl motion-reduce:animate-none" />
      }
    >
      <NewFoundReportContent />
    </Suspense>
  );
}
