import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { Slot } from "radix-ui"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center gap-2 rounded-2xl border border-transparent bg-clip-padding font-display text-sm font-semibold whitespace-nowrap transition-all outline-none select-none focus-visible:ring-4 focus-visible:ring-[#f97316]/30 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "border-[#d35a0b] border-b-[3px] bg-gradient-to-b from-[#fb923c] to-[#f97316] text-[#2b1a0c] shadow-[inset_0_1px_0_rgba(255,255,255,0.5),0_14px_26px_-16px_rgba(249,115,22,0.8)] hover:brightness-105 active:border-b-2",
        outline:
          "glass-soft border-b-[3px] border-b-[#534c42]/15 text-[#4c463e] hover:-translate-y-0.5 hover:bg-white/70 active:translate-y-0 active:border-b-2",
        secondary:
          "glass-soft border-b-[3px] border-b-[#534c42]/15 text-[#4c463e] hover:-translate-y-0.5 hover:bg-white/70 active:translate-y-0 active:border-b-2",
        ghost:
          "text-[#5f5a51] hover:bg-white/55 hover:text-[#24211c] aria-expanded:bg-white/60",
        destructive:
          "border-[#b91c1c]/30 bg-[#b91c1c]/10 text-[#991b1b] hover:bg-[#b91c1c]/15 focus-visible:ring-[#b91c1c]/20",
        link: "text-[#b35a1c] underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4 has-data-[icon=inline-end]:pr-3 has-data-[icon=inline-start]:pl-3",
        xs: "h-7 rounded-xl px-2.5 text-xs [&_svg:not([class*='size-'])]:size-3",
        sm: "h-9 rounded-xl px-3 text-[0.8rem] [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-12 px-5 text-base [&_svg:not([class*='size-'])]:size-5",
        icon: "size-10",
        "icon-xs": "size-7 rounded-xl [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-9 rounded-xl",
        "icon-lg": "size-12",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
