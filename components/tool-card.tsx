import Link from "next/link"
import type { LucideIcon } from "lucide-react"
import { ArrowRight } from "lucide-react"

interface ToolCardProps {
  title: string
  description: string
  icon: LucideIcon
  href: string
  color?: string
  badge?: string
}

export function ToolCard({ title, description, icon: Icon, href, color = "tool-merge", badge }: ToolCardProps) {
  return (
    <Link href={href} className="group block">
      <div className="relative h-full p-6 rounded-2xl border border-border/50 bg-card/80 backdrop-blur-sm hover:border-primary/30 hover:shadow-2xl hover:shadow-primary/5 transition-all duration-500 overflow-hidden group-hover:-translate-y-1">
        {/* Animated gradient background on hover */}
        <div
          className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-all duration-500"
          style={{
            background: `
              radial-gradient(circle at top right, color-mix(in oklch, var(--${color}) 12%, transparent) 0%, transparent 50%),
              radial-gradient(circle at bottom left, color-mix(in oklch, var(--${color}) 8%, transparent) 0%, transparent 50%)
            `,
          }}
        />

        {/* Shimmer effect on hover */}
        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />

        <div className="relative flex flex-col h-full">
          {/* Icon container with glow effect */}
          <div className="flex items-start justify-between mb-5">
            <div
              className="relative flex h-14 w-14 items-center justify-center rounded-2xl transition-all duration-500 group-hover:scale-110 group-hover:shadow-lg"
              style={{
                backgroundColor: `color-mix(in oklch, var(--${color}) 12%, transparent)`,
                color: `var(--${color})`,
              }}
            >
              <Icon className="h-7 w-7 transition-transform duration-300 group-hover:scale-110" />
              {/* Glow effect */}
              <div
                className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-xl"
                style={{ backgroundColor: `color-mix(in oklch, var(--${color}) 30%, transparent)` }}
              />
            </div>
            {badge && (
              <span className="px-2.5 py-1 text-[10px] font-semibold rounded-full bg-primary/10 text-primary border border-primary/20">
                {badge}
              </span>
            )}
          </div>

          {/* Content */}
          <div className="flex-1">
            <h3 className="font-semibold text-lg mb-2 group-hover:text-foreground transition-colors">{title}</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
          </div>

          {/* Arrow indicator with animation */}
          <div className="mt-5 flex items-center gap-2 text-sm font-medium text-muted-foreground group-hover:text-primary transition-all duration-300">
            <span>Use tool</span>
            <ArrowRight className="h-4 w-4 transition-all duration-300 group-hover:translate-x-1.5" />
          </div>
        </div>
      </div>
    </Link>
  )
}
