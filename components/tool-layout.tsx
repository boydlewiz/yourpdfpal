"use client"

import type React from "react"
import Link from "next/link"
import { ArrowLeft, Lock, Zap, Shield } from "lucide-react"
import { Header } from "./header"
import { Footer } from "./footer"
import { Button } from "@/components/ui/button"
import type { LucideIcon } from "lucide-react"

interface ToolLayoutProps {
  title: string
  description: string
  children: React.ReactNode
  icon?: LucideIcon
  color?: string
}

export function ToolLayout({ title, description, children, icon: Icon, color = "tool-merge" }: ToolLayoutProps) {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className="flex-1 py-8 md:py-12">
        <div className="container mx-auto px-4 max-w-5xl">
          {/* Back button */}
          <Link href="/">
            <Button
              variant="ghost"
              size="sm"
              className="mb-6 -ml-2 h-9 text-muted-foreground hover:text-foreground gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              All tools
            </Button>
          </Link>

          {/* Header section */}
          <div className="mb-8 flex flex-col sm:flex-row sm:items-start gap-4">
            {Icon && (
              <div
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl"
                style={{
                  backgroundColor: `color-mix(in oklch, var(--${color}) 15%, transparent)`,
                  color: `var(--${color})`,
                }}
              >
                <Icon className="h-7 w-7" />
              </div>
            )}
            <div>
              <h1 className="text-2xl md:text-3xl font-bold tracking-tight mb-2">{title}</h1>
              <p className="text-muted-foreground">{description}</p>
            </div>
          </div>

          {/* Main content */}
          <div className="mb-8">{children}</div>

          {/* Privacy notice */}
          <div className="flex flex-wrap items-center justify-center gap-6 pt-6 border-t border-border/50">
            {[
              { icon: Lock, text: "Files processed locally" },
              { icon: Zap, text: "No upload required" },
              { icon: Shield, text: "100% private" },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-2 text-xs text-muted-foreground">
                <item.icon className="h-3.5 w-3.5 text-primary" />
                <span>{item.text}</span>
              </div>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
