import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 font-heading text-lg leading-none whitespace-nowrap select-none disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "pixel-button bg-primary text-primary-foreground hover:brightness-110",
        secondary: "pixel-button bg-secondary text-secondary-foreground hover:brightness-110",
        outline: "pixel-button bg-card text-card-foreground hover:bg-muted",
        ghost: "text-foreground hover:text-highlight",
        destructive: "pixel-button bg-card text-destructive hover:bg-muted",
        link: "text-highlight underline underline-offset-4",
      },
      size: {
        default: "h-11 px-5",
        sm: "h-10 px-3 text-base",
        lg: "h-13 px-7 text-xl",
        icon: "size-11",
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
