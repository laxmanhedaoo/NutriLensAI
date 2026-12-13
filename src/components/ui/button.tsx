import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

/* Pill buttons per DESIGN.md: full radius, min 44px tall, scale(0.95) on press. */
const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center gap-2 rounded-full border border-transparent font-semibold whitespace-nowrap transition-all duration-200 outline-none select-none focus-visible:ring-3 focus-visible:ring-ring/40 active:scale-95 disabled:pointer-events-none disabled:opacity-45 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-[18px]",
  {
    variants: {
      variant: {
        default: "bg-fresh text-white hover:bg-leaf",
        outline: "border-fresh bg-transparent text-fresh hover:bg-mint/60",
        secondary: "bg-mint text-leaf hover:bg-mint/80",
        ghost: "text-muted-foreground hover:bg-black/5",
        destructive: "text-destructive hover:bg-destructive/5",
        "destructive-outline": "border-destructive text-destructive hover:bg-destructive/5",
        inverted: "bg-white text-fresh hover:bg-white/90",
        link: "rounded-md px-1 text-fresh hover:underline",
      },
      size: {
        default: "h-11 px-5 text-base",
        sm: "h-10 px-4 text-sm",
        lg: "h-12 px-6 text-base",
        icon: "size-11",
        "icon-sm": "size-9",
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
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
