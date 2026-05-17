// src/components/ui/chip.tsx
import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { X } from "lucide-react"
import { cn } from "@/lib/utils"

const chipVariants = cva("chip", {
  variants: {
    variant: {
      default: "chip-default",
      muted: "chip-muted",
    },
  },
  defaultVariants: {
    variant: "default",
  },
})

export interface ChipProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof chipVariants> {
  label: string
  onRemove?: () => void
}

const Chip = React.forwardRef<HTMLSpanElement, ChipProps>(
  ({ className, variant, label, onRemove, ...props }, ref) => {
    return (
      <span
        ref={ref}
        className={cn(chipVariants({ variant, className }))}
        {...props}
      >
        {label}
        {onRemove && (
          <button
            type="button"
            onClick={onRemove}
            className="ml-0.5 -mr-0.5 rounded focus:outline-none"
            style={{ opacity: 0.6, transition: 'opacity 0.1s ease' }}
            onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.opacity = '1' }}
            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.opacity = '0.6' }}
            aria-label={`Remove ${label}`}
          >
            <X className="h-3 w-3" />
          </button>
        )}
      </span>
    )
  }
)
Chip.displayName = "Chip"

export { Chip, chipVariants }
