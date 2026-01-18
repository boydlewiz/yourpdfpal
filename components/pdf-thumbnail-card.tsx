"use client"

import { useState } from "react"
import Image from "next/image"
import { RotateCw, Trash2, GripVertical, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface PDFThumbnailCardProps {
  pageNumber: number
  thumbnail: string
  selected?: boolean
  rotation?: number
  draggable?: boolean
  showRotate?: boolean
  showDelete?: boolean
  showSelect?: boolean
  onSelect?: () => void
  onRotate?: () => void
  onDelete?: () => void
}

export function PDFThumbnailCard({
  pageNumber,
  thumbnail,
  selected = false,
  rotation = 0,
  draggable = false,
  showRotate = false,
  showDelete = false,
  showSelect = false,
  onSelect,
  onRotate,
  onDelete,
}: PDFThumbnailCardProps) {
  const [isHovered, setIsHovered] = useState(false)

  return (
    <div
      className={cn(
        "group relative rounded-xl border-2 overflow-hidden transition-all duration-200",
        selected ? "border-primary bg-primary/5 ring-2 ring-primary/20" : "border-border hover:border-primary/50",
        draggable && "cursor-grab active:cursor-grabbing",
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={showSelect ? onSelect : undefined}
    >
      {draggable && (
        <div className="absolute top-2 left-2 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
          <div className="flex h-6 w-6 items-center justify-center rounded-md bg-background/80 backdrop-blur-sm">
            <GripVertical className="h-4 w-4 text-muted-foreground" />
          </div>
        </div>
      )}

      {showSelect && (
        <div className="absolute top-2 right-2 z-10">
          <div
            className={cn(
              "flex h-6 w-6 items-center justify-center rounded-full border-2 transition-all",
              selected ? "bg-primary border-primary text-primary-foreground" : "bg-background/80 border-border",
            )}
          >
            {selected && <Check className="h-3 w-3" />}
          </div>
        </div>
      )}

      <div className="aspect-[3/4] relative bg-muted/50 p-2">
        <div className="relative w-full h-full" style={{ transform: `rotate(${rotation}deg)` }}>
          <Image src={thumbnail || "/placeholder.svg"} alt={`Page ${pageNumber}`} fill className="object-contain" />
        </div>
      </div>

      <div className="p-2 bg-muted/30 flex items-center justify-between">
        <span className="text-xs font-medium text-muted-foreground">Page {pageNumber}</span>

        {(showRotate || showDelete) && isHovered && (
          <div className="flex gap-1">
            {showRotate && (
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6 rounded-md"
                onClick={(e) => {
                  e.stopPropagation()
                  onRotate?.()
                }}
              >
                <RotateCw className="h-3 w-3" />
              </Button>
            )}
            {showDelete && (
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6 rounded-md text-destructive hover:text-destructive"
                onClick={(e) => {
                  e.stopPropagation()
                  onDelete?.()
                }}
              >
                <Trash2 className="h-3 w-3" />
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
