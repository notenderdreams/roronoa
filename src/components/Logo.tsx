import Image from "next/image";
import logo from "@/assets/logo.svg";

/** Roronoa wordmark. Size it with a height class. */
export function Logo({ className = "h-7" }: { className?: string }) {
  return <Image src={logo} alt="Roronoa" loading="eager" className={`w-auto ${className}`} />;
}
