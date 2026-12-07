import * as React from "react"
import { cn } from "cn"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "glass-field h-11 w-full min-w-0 rounded-2xl px-3 py-1.5 font-body text-base font-semibold text-[#3d3831] transition-all outline-none file:mr-2 file:inline-flex file:h-7 file:items-center file:rounded-xl file:border-0 file:bg-white/60 file:px-2 file:font-display file:text-xs file:font-semibold file:text-[#4c463e] placeholder:font-normal placeholder:text-[#8a8377] hover:bg-white/65 focus-visible:border-[#f97316]/50 focus-visible:ring-4 focus-visible:ring-[#f97316]/20 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm",
        className
      )}
      {...props}
    />
  )
}

export { Input }
