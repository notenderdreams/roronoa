import Image from "next/image";
import Link from "next/link";
import campusMap from "@/assets/campus-map.jpg";
import { Logo } from "@/components/Logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid flex-1 lg:grid-cols-2">
      <aside className="sticky top-0 hidden h-screen overflow-hidden lg:block">
        <div className="relative h-full w-full">
          <Image
            src={campusMap}
            alt=""
            fill
            sizes="(min-width: 64rem) 80vw, 1px"
            placeholder="blur"
            className="object-cover"
          />
        </div>
      </aside>
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 py-8 [&_[data-slot=button]]:h-10 [&_[data-slot=card-footer]]:border-0 [&_[data-slot=card-footer]]:bg-transparent [&_[data-slot=card-header]]:text-center [&_[data-slot=card]]:bg-transparent [&_[data-slot=card]]:ring-0 [&_[data-slot=field-group]]:gap-4 [&_[data-slot=field]]:gap-2 [&_h1]:text-3xl [&_input]:h-10 [&_input]:bg-card">
        <Link href="/" className="blur-in">
          <Logo className="h-16" />
        </Link>
        {children}
      </main>
    </div>
  );
}
