import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { Slot } from "radix-ui"

const badgeVariants = cva(
  "group/badge inline-flex h-6 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-full border border-transparent px-2.5 py-0.5 font-display text-xs font-semibold whitespace-nowrap transition-all focus-visible:ring-4 focus-visible:ring-[#f97316]/25 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2 aria-invalid:border-destructive aria-invalid:ring-destructive/20 [&>svg]:pointer-events-none [&>svg]:size-3!",
  {
    variants: {
      variant: {
        default:
          "border-[#d35a0b] bg-gradient-to-b from-[#fb923c] to-[#f97316] text-[#2b1a0c] shadow-[inset_0_1px_0_rgba(255,255,255,0.5)] [a]:hover:brightness-105",
        secondary:
          "glass-soft border-white/75 text-[#5d574e] [a]:hover:bg-white/70",
        destructive:
          "border-[#b91c1c]/25 bg-[#b91c1c]/10 text-[#991b1b] focus-visible:ring-destructive/20 [a]:hover:bg-destructive/20",
        outline:
          "glass-soft border-white/75 text-[#5d574e] [a]:hover:bg-white/70",
        ghost: "text-[#5f5a51] hover:bg-white/55 hover:text-[#24211c]",
        link: "text-[#b35a1c] underline-offset-4 hover:underline",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Badge({
  className,
  variant = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "span"

  return (
    <Comp
      data-slot="badge"
      data-variant={variant}
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  )
}

export { Badge, badgeVariants }
