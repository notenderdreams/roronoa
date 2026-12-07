import * as React from "react"
import { cn } from "cn"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "glass-field flex field-sizing-content min-h-28 w-full rounded-2xl px-3 py-2.5 font-body text-base font-semibold text-[#3d3831] transition-all outline-none placeholder:font-normal placeholder:text-[#8a8377] hover:bg-white/65 focus-visible:border-[#f97316]/50 focus-visible:ring-4 focus-visible:ring-[#f97316]/20 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
