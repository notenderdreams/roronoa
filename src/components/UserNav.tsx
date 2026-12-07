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

export function UserNav({ user }: UserNavProps) {
  const pathname = usePathname();
  const isAdmin = user.role === "admin";

  const links = [
    { href: "/found/new", label: "Report Found" },
    { href: "/my-reports", label: "My Reports" },
    ...(isAdmin ? [{ href: "/admin/handovers", label: "Admin Panel" }] : []),
  ];

  return (
    <header className="border-b bg-card">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 flex-wrap gap-2">
        <div className="flex items-center gap-2 sm:gap-6">
          <Link href="/" className="flex items-center gap-2 font-bold text-lg tracking-tight">
            <Logo />
            <Badge variant="secondary" className="hidden text-xs capitalize sm:inline-flex">
              {user.role || "user"}
            </Badge>
          </Link>
          <nav className="flex items-center gap-1">
            {links.map((link) => {
              const active =
                pathname === link.href ||
                (link.href === "/my-reports" && pathname.startsWith("/my-reports/"));
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`whitespace-nowrap rounded-md px-2 py-1.5 text-sm sm:px-3 font-medium transition-colors ${
                    active
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="ml-auto flex items-center gap-4">
          <span className="hidden text-xs text-muted-foreground sm:inline-block">
            {user.name} ({user.email})
          </span>
          <SignOutButton />
        </div>
      </div>
    </header>
  );
}
