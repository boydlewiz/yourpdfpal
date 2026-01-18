"use client"

import { Loader2, CheckCircle2, XCircle } from "lucide-react"
import { Button } from "@/components/ui/button"

interface ProcessingOverlayProps {
  status: "idle" | "processing" | "success" | "error"
  message?: string
  onReset?: () => void
}

export function ProcessingOverlay({ status, message, onReset }: ProcessingOverlayProps) {
  if (status === "idle") return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/90 backdrop-blur-sm animate-fade-in">
      <div className="flex flex-col items-center gap-4 p-6 rounded-xl border border-border bg-card max-w-xs text-center animate-scale-in">
        {status === "processing" && (
          <>
            <Loader2 className="h-8 w-8 text-primary animate-spin" />
            <div>
              <h3 className="font-semibold text-sm">Processing...</h3>
              <p className="text-xs text-muted-foreground mt-1">{message || "Please wait"}</p>
            </div>
          </>
        )}

        {status === "success" && (
          <>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500/10">
              <CheckCircle2 className="h-5 w-5 text-emerald-500" />
            </div>
            <div>
              <h3 className="font-semibold text-sm">Done!</h3>
              <p className="text-xs text-muted-foreground mt-1">{message || "Your file is ready"}</p>
            </div>
            {onReset && (
              <Button onClick={onReset} size="sm" className="mt-1">
                Process Another
              </Button>
            )}
          </>
        )}

        {status === "error" && (
          <>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-destructive/10">
              <XCircle className="h-5 w-5 text-destructive" />
            </div>
            <div>
              <h3 className="font-semibold text-sm">Error</h3>
              <p className="text-xs text-muted-foreground mt-1">{message || "Something went wrong"}</p>
            </div>
            {onReset && (
              <Button onClick={onReset} variant="outline" size="sm" className="mt-1 bg-transparent">
                Try Again
              </Button>
            )}
          </>
        )}
      </div>
    </div>
  )
}
