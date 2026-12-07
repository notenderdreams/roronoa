import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  CheckCircle2,
  Clock3,
  FileText,
  HandHeart,
  MapPin,
  PackageCheck,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import campusMap from "@/assets/campus-map.jpg";
import { SignOutButton } from "@/components/AuthForms";
import { Logo } from "@/components/Logo";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/guards";

const steps = [
  {
    number: "01",
    title: "See something? Say something.",
    body: "Snap a photo and pin the exact spot on the campus map.",
    icon: Search,
    tone: "bg-gradient-to-br from-[#fff8f1] to-[#ffe1c7] text-[#f97316]",
  },
  {
    number: "02",
    title: "Drop it off.",
    body: "Hand the item to an admin and share the report ID you get.",
    icon: HandHeart,
    tone: "bg-gradient-to-br from-white to-[#dfdbd3] text-[#6d675d]",
  },
  {
    number: "03",
    title: "Watch it go home.",
    body: "Follow the live status until it is back with its owner.",
    icon: Sparkles,
    tone: "bg-gradient-to-br from-white to-[#dfdbd3] text-[#6d675d]",
  },
];

const quietButton =
  "group flex h-12 items-center justify-center gap-2 rounded-2xl border border-white/80 border-b-[4px] border-b-[#534c42]/15 bg-white/40 px-4 font-display text-sm font-semibold text-[#5d574e] shadow-[inset_0_1px_0_rgba(255,255,255,0.94),0_12px_24px_-22px_rgba(42,37,30,0.65)] backdrop-blur-md transition duration-150 hover:-translate-y-0.5 hover:bg-white/70 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#f97316]/30 active:translate-y-0 active:border-b-2";

async function AdminStats() {
  const [pending, inCustody, returned] = await Promise.all([
    db.foundReport.count({ where: { status: "PENDING_HANDOVER" } }),
    db.foundReport.count({ where: { status: "IN_CUSTODY" } }),
    db.foundReport.count({ where: { status: "RETURNED" } }),
  ]);

  const tiles = [
    {
      label: "Pending",
      value: pending,
      href: "/admin/handovers",
      icon: Clock3,
      tone: "bg-gradient-to-br from-[#fff8f0] to-[#ffe0c4] text-[#f97316]",
    },
    {
      label: "In custody",
      value: inCustody,
      href: "/admin/inventory",
      icon: PackageCheck,
      tone: "bg-gradient-to-br from-[#fbfaf7] to-[#e0dcd4] text-[#6e675c]",
    },
    {
      label: "Returned",
      value: returned,
      icon: CheckCircle2,
      tone: "bg-gradient-to-br from-[#fbfaf7] to-[#e0dcd4] text-[#6e675c]",
    },
  ];

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3">
        <p className="font-display text-sm font-semibold text-[#4c463e]">Live campus pulse</p>
        <Link
          href="/admin/reports"
          className="inline-flex items-center gap-1 font-display text-[11px] font-semibold text-[#b35a1c] underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#f97316]/30"
        >
          All reports
          <ArrowUpRight className="size-3" aria-hidden />
        </Link>
      </div>

      <div className="grid grid-cols-3 gap-2.5">
        {tiles.map((tile) => {
          const content = (
            <>
              <span
                className={`grid size-8 place-items-center rounded-xl border border-white/90 shadow-[inset_0_-2px_0_rgba(90,84,74,0.08)] ${tile.tone}`}
              >
                <tile.icon className="size-4" strokeWidth={2.2} aria-hidden />
              </span>
              <span className="font-display text-2xl font-bold leading-none text-[#24211c]">
                {tile.value}
              </span>
              <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#8a8377]">
                {tile.label}
              </span>
            </>
          );

          const classes =
            "flex flex-col items-start gap-1.5 rounded-2xl border border-white/80 bg-gradient-to-br from-white/70 to-white/30 p-3 text-left shadow-[0_12px_26px_-24px_rgba(42,37,30,0.65),inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-md";

          return tile.href ? (
            <Link
              key={tile.label}
              href={tile.href}
              className={`${classes} transition duration-150 hover:-translate-y-0.5 hover:bg-white/80 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#f97316]/30`}
            >
              {content}
            </Link>
          ) : (
            <div key={tile.label} className={classes}>
              {content}
            </div>
          );
        })}
      </div>
    </div>
  );
}

async function Who() {
  const user = await requireUser();
  const isAdmin = user.role === "admin";
  const firstName = user.name.trim().split(/\s+/)[0] || "there";
  const initial = firstName.slice(0, 1).toUpperCase();

  return (
    <section className="relative overflow-hidden rounded-[2rem] border border-white/70 bg-gradient-to-br from-white/55 to-white/25 p-4 shadow-[0_38px_90px_-42px_rgba(42,37,30,0.62),inset_0_1px_0_rgba(255,255,255,0.98),inset_0_-1px_0_rgba(120,113,103,0.12)] backdrop-blur-[34px] backdrop-saturate-125 sm:p-6">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white to-transparent"
      />
      <div
        aria-hidden
        className="absolute -right-16 -top-20 size-44 rounded-full bg-[#f97316]/15 blur-3xl"
      />
      <div
        aria-hidden
        className="absolute -bottom-24 -left-16 size-44 rounded-full bg-white/60 blur-3xl"
      />

      <div className="relative">
        <div className="flex items-center gap-3">
          <div className="grid size-14 shrink-0 place-items-center rounded-[1.2rem] border border-white/55 bg-gradient-to-br from-[#4d4942] to-[#24211c] font-display text-2xl font-bold text-white shadow-[inset_0_-4px_0_rgba(0,0,0,0.25),inset_0_1px_0_rgba(255,255,255,0.28),0_14px_28px_-16px_rgba(36,33,28,0.9)]">
            {initial}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="truncate font-display text-xl font-bold leading-tight text-[#24211c]">
                Hi, {firstName}
              </p>
              <span
                className={`rounded-full border px-2 py-0.5 font-display text-[10px] font-semibold uppercase tracking-[0.1em] shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] ${
                  isAdmin
                    ? "border-[#f97316]/30 bg-gradient-to-br from-[#fff7ef]/90 to-[#ffe2cb]/65 text-[#a34510]"
                    : "border-white/80 bg-white/50 text-[#5d574e]"
                }`}
              >
                {isAdmin ? "Admin" : "Student"}
              </span>
            </div>
            <p className="truncate text-xs font-semibold text-[#797267]">{user.email}</p>
          </div>
        </div>

        <div className="my-5 flex items-center gap-3" aria-hidden>
          <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#464037]/15 to-transparent" />
          <Sparkles className="size-4 text-[#f97316]" />
          <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#464037]/15 to-transparent" />
        </div>

        {isAdmin ? (
          <AdminStats />
        ) : (
          <div className="rounded-2xl border border-white/80 bg-gradient-to-br from-white/60 to-white/30 p-4 backdrop-blur-md">
            <div className="flex items-center gap-2.5">
              <span className="grid size-9 place-items-center rounded-xl border border-white/90 bg-gradient-to-br from-[#fff8f0] to-[#ffe0c4] text-[#d15c12] shadow-[inset_0_-2px_0_rgba(90,84,74,0.08)]">
                <FileText className="size-4" aria-hidden />
              </span>
              <div>
                <p className="font-display text-sm font-semibold text-[#4c463e]">
                  Everything in one place
                </p>
                <p className="text-xs font-semibold text-[#777065]">
                  Track every report and status update from your dashboard.
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="mt-5 space-y-3">
          <Link
            href="/found/new"
            className="group flex h-14 w-full items-center justify-center gap-2 rounded-2xl border border-[#d35a0b] border-b-[5px] bg-gradient-to-b from-[#fb923c] to-[#f97316] px-5 font-display text-base font-bold uppercase tracking-[0.04em] text-[#2b1a0c] shadow-[inset_0_1px_0_rgba(255,255,255,0.52),0_18px_30px_-18px_rgba(249,115,22,0.8)] transition duration-150 hover:brightness-105 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#f97316]/40 active:translate-y-[3px] active:border-b-2"
          >
            <Plus
              className="size-5 transition-transform duration-200 group-hover:rotate-90"
              aria-hidden
            />
            Report a found item
            <ArrowUpRight
              className="ml-auto size-4 opacity-55 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              aria-hidden
            />
          </Link>

          <div className="grid grid-cols-2 gap-2.5">
            <Link href="/my-reports" className={quietButton}>
              <FileText className="size-4" aria-hidden />
              My reports
            </Link>
            <SignOutButton className="h-12 w-full rounded-2xl border border-white/80 border-b-[4px] border-b-[#534c42]/15 bg-white/30 font-display text-sm font-semibold text-[#797267] shadow-[inset_0_1px_0_rgba(255,255,255,0.94),0_12px_24px_-22px_rgba(42,37,30,0.55)] backdrop-blur-md transition duration-150 hover:-translate-y-0.5 hover:bg-white/60 hover:text-[#24211c] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#f97316]/30 active:translate-y-0 active:border-b-2" />
          </div>

          {isAdmin ? (
            <div className="grid grid-cols-3 gap-2">
              <Link
                href="/admin/handovers"
                className={`${quietButton} h-[4.4rem] flex-col gap-1 py-2`}
              >
                <span className="grid size-7 place-items-center rounded-lg border border-white/90 bg-gradient-to-br from-[#fff9f2] to-[#ffe2c8] text-[#f97316] shadow-[inset_0_-2px_0_rgba(90,84,74,0.08)]">
                  <Clock3 className="size-3.5" aria-hidden />
                </span>
                <span className="text-[11px] leading-none">Handovers</span>
              </Link>
              <Link
                href="/admin/inventory"
                className={`${quietButton} h-[4.4rem] flex-col gap-1 py-2`}
              >
                <span className="grid size-7 place-items-center rounded-lg border border-white/90 bg-gradient-to-br from-[#fbfaf7] to-[#dfdbd3] text-[#6d675d] shadow-[inset_0_-2px_0_rgba(90,84,74,0.08)]">
                  <PackageCheck className="size-3.5" aria-hidden />
                </span>
                <span className="text-[11px] leading-none">Inventory</span>
              </Link>
              <Link
                href="/admin/reports"
                className={`${quietButton} h-[4.4rem] flex-col gap-1 py-2`}
              >
                <span className="grid size-7 place-items-center rounded-lg border border-white/90 bg-gradient-to-br from-[#fbfaf7] to-[#dfdbd3] text-[#6d675d] shadow-[inset_0_-2px_0_rgba(90,84,74,0.08)]">
                  <ShieldCheck className="size-3.5" aria-hidden />
                </span>
                <span className="text-[11px] leading-none">Manage</span>
              </Link>
            </div>
          ) : null}

          <p className="flex items-center justify-center gap-1.5 pt-1 text-center text-[11px] font-semibold text-[#857e72]">
            <ShieldCheck className="size-3.5 text-[#a45a26]" aria-hidden />
            Private photos. Verified handovers.
          </p>
        </div>
      </div>
    </section>
  );
}

function DashboardSkeleton() {
  return (
    <div className="h-[29rem] animate-pulse rounded-[2rem] border border-white/70 bg-white/30 shadow-[0_38px_90px_-42px_rgba(42,37,30,0.35)] backdrop-blur-2xl motion-reduce:animate-none" />
  );
}

export default function Home() {
  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-[#e9e6df] px-4 py-5 font-body sm:px-6 lg:px-8">
      <Image
        src={campusMap}
        alt=""
        fill
        priority
        sizes="100vw"
        className="-z-20 object-cover opacity-[0.17] grayscale contrast-[0.92] brightness-[1.1] mix-blend-multiply"
      />
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[linear-gradient(135deg,#f8f6f1_0%,#e9e6df_54%,#f2efe9_100%)]"
      />
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_12%_18%,rgba(255,255,255,0.95),transparent_32%),radial-gradient(circle_at_88%_8%,rgba(249,115,22,0.2),transparent_27%),radial-gradient(circle_at_74%_88%,rgba(188,182,172,0.45),transparent_36%)]"
      />
      <div
        aria-hidden
        className="absolute -right-[330px] -top-[500px] -z-10 size-[980px] rounded-full opacity-60 blur-[70px]"
        style={{
          background:
            "conic-gradient(from 210deg, rgba(255,255,255,0.75), rgba(181,176,166,0.32), rgba(255,255,255,0.8), rgba(207,202,192,0.28), rgba(255,255,255,0.7))",
        }}
      />
      <div
        aria-hidden
        className="absolute -left-24 top-24 -z-10 size-80 rounded-full bg-white/70 blur-[90px]"
      />
      <div
        aria-hidden
        className="absolute -right-24 top-1/3 -z-10 size-96 rounded-full bg-[#f97316]/15 blur-[100px]"
      />
      <div
        aria-hidden
        className="absolute -bottom-32 left-1/3 -z-10 size-96 rounded-full bg-white/50 blur-[110px]"
      />

      <div className="mx-auto flex min-h-[calc(100vh-2.5rem)] w-full max-w-6xl flex-col">
        <header className="flex items-center justify-between gap-4 py-1">
          <Link
            href="/"
            aria-label="Roronoa home"
            className="rounded-xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#f97316]/30"
          >
            <Logo className="h-12 sm:h-14" />
          </Link>

          <span className="inline-flex items-center gap-2 rounded-full border border-white/70 bg-gradient-to-br from-white/60 to-white/25 px-3.5 py-2 font-display text-xs font-semibold text-[#4b463e] shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_8px_20px_-14px_rgba(46,41,34,0.55)] backdrop-blur-md">
            <span className="relative flex size-2" aria-hidden>
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#f97316] opacity-60 motion-reduce:animate-none" />
              <span className="relative inline-flex size-2 rounded-full bg-[#f97316]" />
            </span>
            <MapPin className="size-3.5 text-[#f97316]" aria-hidden />
            IUT campus
          </span>
        </header>

        <div className="grid flex-1 content-center gap-8 py-8 lg:grid-cols-[1.08fr_0.92fr] lg:items-center lg:gap-16 lg:py-10">
          <div className="stagger max-w-xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/70 bg-gradient-to-br from-white/60 to-white/25 px-3.5 py-1.5 font-display text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6b655b] shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_8px_20px_-16px_rgba(46,41,34,0.6)] backdrop-blur-md">
              <Sparkles className="size-3.5 text-[#f97316]" aria-hidden />
              The campus good-deed club
            </span>

            <h1 className="mt-4 font-display text-[3.4rem] font-bold leading-[0.9] tracking-[-0.035em] text-[#24211c] sm:text-7xl lg:text-[5rem]">
              <span className="block">Campus lost</span>
              <span className="block">&amp; found</span>
            </h1>

            <p className="mt-5 max-w-md text-base font-semibold leading-relaxed text-[#5f5a51] sm:text-lg">
              The friendly corner of IUT where found things get back to the people who miss them.
            </p>

            <div className="mt-7 space-y-2.5">
              {steps.map((step) => (
                <div
                  key={step.number}
                  className="group flex items-center gap-3.5 rounded-[1.35rem] border border-white/70 bg-gradient-to-br from-white/50 to-white/20 p-2.5 pr-4 shadow-[0_18px_40px_-32px_rgba(46,41,34,0.7),inset_0_1px_0_rgba(255,255,255,0.92)] backdrop-blur-md transition duration-200 hover:-translate-y-0.5 hover:bg-white/60"
                >
                  <span
                    className={`grid size-10 shrink-0 place-items-center rounded-2xl border border-white/90 shadow-[inset_0_-3px_0_rgba(90,83,73,0.09)] ${step.tone}`}
                  >
                    <step.icon className="size-4.5" strokeWidth={2.2} aria-hidden />
                  </span>
                  <div className="min-w-0">
                    <p className="font-display text-sm font-semibold leading-tight text-[#3d3831] sm:text-base">
                      <span className="mr-1.5 font-mono text-[10px] font-medium text-[#9a9388]">
                        {step.number}
                      </span>
                      {step.title}
                    </p>
                    <p className="mt-0.5 text-xs font-semibold leading-snug text-[#777065] sm:text-[13px]">
                      {step.body}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="blur-in w-full justify-self-end lg:max-w-[29rem]">
            <Suspense fallback={<DashboardSkeleton />}>
              <Who />
            </Suspense>
          </div>
        </div>
      </div>
    </main>
  );
}
