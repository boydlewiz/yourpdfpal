"use client"
import Image from "next/image"
import { FileText, Loader2, RotateCw, RotateCcw, Trash2, GripVertical, Check } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

interface PDFPageThumbnailProps {
  pageNumber: number
  thumbnail?: string
  isLoading?: boolean
  isSelected?: boolean
  isMarkedForDeletion?: boolean
  rotation?: number
  showRotateControls?: boolean
  showDeleteOverlay?: boolean
  draggable?: boolean
  onSelect?: () => void
  onRotateLeft?: () => void
  onRotateRight?: () => void
  className?: string
}

export function PDFPageThumbnail({
  pageNumber,
  thumbnail,
  isLoading = false,
  isSelected = false,
  isMarkedForDeletion = false,
  rotation = 0,
  showRotateControls = false,
  showDeleteOverlay = false,
  draggable = false,
  onSelect,
  onRotateLeft,
  onRotateRight,
  className,
}: PDFPageThumbnailProps) {
  return (
    <div
      onClick={onSelect}
      className={cn(
        "relative flex flex-col items-center p-3 rounded-2xl border-2 bg-card/80 backdrop-blur-sm transition-all duration-300",
        isSelected && !isMarkedForDeletion && "border-primary ring-4 ring-primary/20 shadow-lg shadow-primary/10",
        isMarkedForDeletion && "border-destructive/50 bg-destructive/5",
        !isSelected &&
          !isMarkedForDeletion &&
          "border-border/50 hover:border-primary/30 hover:shadow-xl hover:shadow-black/5 dark:hover:shadow-black/20 hover:-translate-y-1",
        onSelect && "cursor-pointer",
        draggable && "cursor-grab active:cursor-grabbing",
        className,
      )}
    >
      {/* Selection indicator */}
      {isSelected && !isMarkedForDeletion && (
        <div className="absolute -top-2.5 -right-2.5 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/30 animate-scale-in">
          <Check className="h-4 w-4" strokeWidth={3} />
        </div>
      )}

      {/* Drag handle */}
      {draggable && (
        <div className="absolute top-2 left-2 z-10 p-1.5 rounded-lg bg-background/90 backdrop-blur-sm border border-border/50 opacity-0 group-hover:opacity-100 transition-opacity shadow-sm">
          <GripVertical className="h-4 w-4 text-muted-foreground" />
        </div>
      )}

      <div
        className={cn(
          "relative w-full aspect-[3/4] rounded-xl overflow-hidden bg-secondary/50 mb-3 transition-all duration-300 shadow-inner",
          isMarkedForDeletion && "opacity-40",
        )}
        style={{ transform: `rotate(${rotation}deg)` }}
      >
        {isLoading ? (
          <div className="absolute inset-0 flex items-center justify-center bg-secondary/30">
            <div className="flex flex-col items-center gap-2">
              <Loader2 className="h-8 w-8 text-primary animate-spin" />
              <span className="text-xs text-muted-foreground">Loading...</span>
            </div>
          </div>
        ) : thumbnail ? (
          <Image
            src={thumbnail || "/placeholder.svg"}
            alt={`Page ${pageNumber}`}
            fill
            className="object-contain p-1"
            unoptimized
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <FileText className="h-12 w-12 text-muted-foreground/30" />
          </div>
        )}
      </div>

      {/* Delete overlay */}
      {showDeleteOverlay && isMarkedForDeletion && (
        <div className="absolute inset-3 flex items-center justify-center rounded-xl bg-destructive/20 backdrop-blur-sm pointer-events-none">
          <div className="flex flex-col items-center gap-1">
            <Trash2 className="h-10 w-10 text-destructive" />
            <span className="text-xs font-medium text-destructive">Will be deleted</span>
          </div>
        </div>
      )}

      {/* Page number and controls */}
      <div className="flex items-center justify-center gap-2 w-full">
        {showRotateControls && (
          <Button
            variant="ghost"
            size="icon"
            onClick={(e) => {
              e.stopPropagation()
              onRotateLeft?.()
            }}
            className="h-8 w-8 rounded-lg hover:bg-primary/10 hover:text-primary transition-colors"
          >
            <RotateCcw className="h-4 w-4" />
          </Button>
        )}
        <span
          className={cn(
            "text-sm font-semibold tabular-nums min-w-[2rem] text-center px-2 py-1 rounded-lg bg-secondary/50",
            isMarkedForDeletion && "line-through text-muted-foreground",
          )}
        >
          {pageNumber}
        </span>
        {showRotateControls && (
          <Button
            variant="ghost"
            size="icon"
            onClick={(e) => {
              e.stopPropagation()
              onRotateRight?.()
            }}
            className="h-8 w-8 rounded-lg hover:bg-primary/10 hover:text-primary transition-colors"
          >
            <RotateCw className="h-4 w-4" />
          </Button>
        )}
      </div>
    </div>
  )
}
