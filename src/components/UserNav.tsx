"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/Logo";
import { SignOutButton } from "@/components/AuthForms";
import { Badge } from "@/components/ui/badge";

interface UserNavProps {
  user: {
    name: string;
    email: string;
    role?: string | null;
  };
}

const navLink =
  "whitespace-nowrap rounded-full border px-3.5 py-2 font-display text-[13px] font-semibold transition-all";
const activeLink =
  "border-[#d35a0b] border-b-[3px] bg-gradient-to-b from-[#fb923c] to-[#f97316] text-[#2b1a0c] shadow-[inset_0_1px_0_rgba(255,255,255,0.5),0_10px_18px_-14px_rgba(249,115,22,0.8)]";
const idleLink =
  "border-white/60 bg-white/25 text-[#5d574e] hover:-translate-y-0.5 hover:bg-white/60 hover:text-[#24211c]";

export function UserNav({ user }: UserNavProps) {
  const pathname = usePathname();
  const isAdmin = user.role === "admin";

  const links = [
    { href: "/found/new", label: "Report Found" },
    { href: "/my-reports", label: "My Reports" },
    ...(isAdmin ? [{ href: "/admin/handovers", label: "Admin Panel" }] : []),
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-white/60 bg-white/55 shadow-[0_10px_30px_-24px_rgba(42,37,30,0.5)] backdrop-blur-2xl">
      <div className="mx-auto grid max-w-7xl grid-cols-[1fr_auto] items-center gap-x-3 gap-y-2 px-4 py-3 sm:px-6 lg:grid-cols-[auto_1fr_auto]">
        <Link
          href="/"
          className="col-start-1 row-start-1 flex w-fit items-center gap-2 justify-self-start rounded-xl font-display text-lg font-bold tracking-tight focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#f97316]/30"
        >
          <Logo className="h-8" />
          <Badge variant="secondary" className="hidden capitalize sm:inline-flex">
            {user.role || "user"}
          </Badge>
        </Link>

        <nav className="col-span-2 row-start-2 flex flex-wrap items-center gap-1.5 lg:col-span-1 lg:col-start-2 lg:row-start-1 lg:pl-3">
          {links.map((link) => {
            const active =
              pathname === link.href ||
              (link.href === "/my-reports" && pathname.startsWith("/my-reports/"));
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`${navLink} ${active ? activeLink : idleLink}`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="col-start-2 row-start-1 flex items-center justify-end gap-3 lg:col-start-3">
          <span className="hidden font-semibold text-[#797267] text-xs sm:inline-block">
            {user.name} ({user.email})
          </span>
          <SignOutButton className="h-9 rounded-xl px-3 text-xs" />
        </div>
      </div>
    </header>
  );
}
