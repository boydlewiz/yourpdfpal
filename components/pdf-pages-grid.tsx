"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Loader2 } from "lucide-react"
import { PDFPageThumbnail } from "./pdf-page-thumbnail"
import { renderPDFThumbnails, type PageThumbnail } from "@/lib/pdf-renderer"
import { cn } from "@/lib/utils"

interface PDFPagesGridProps {
  file: File
  selectedPages?: Set<number>
  markedForDeletion?: Set<number>
  rotations?: Map<number, number>
  pageOrder?: number[]
  mode: "select" | "delete" | "rotate" | "reorder"
  onPageSelect?: (pageNumber: number) => void
  onPageRotateLeft?: (pageNumber: number) => void
  onPageRotateRight?: (pageNumber: number) => void
  onReorder?: (newOrder: number[]) => void
  className?: string
}

export function PDFPagesGrid({
  file,
  selectedPages = new Set(),
  markedForDeletion = new Set(),
  rotations = new Map(),
  pageOrder,
  mode,
  onPageSelect,
  onPageRotateLeft,
  onPageRotateRight,
  onReorder,
  className,
}: PDFPagesGridProps) {
  const [thumbnails, setThumbnails] = useState<PageThumbnail[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null)

  useEffect(() => {
    let isMounted = true

    async function loadThumbnails() {
      setIsLoading(true)
      try {
        const thumbs = await renderPDFThumbnails(file, { scale: 0.8 })
        if (isMounted) {
          setThumbnails(thumbs)
        }
      } catch (error) {
        console.error("Failed to render thumbnails:", error)
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }

    loadThumbnails()

    return () => {
      isMounted = false
    }
  }, [file])

  const handleDragStart = (index: number) => {
    if (mode !== "reorder") return
    setDraggedIndex(index)
  }

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault()
    if (mode !== "reorder" || draggedIndex === null || draggedIndex === index) return

    const currentOrder = pageOrder || thumbnails.map((t) => t.pageNumber)
    const newOrder = [...currentOrder]
    const draggedItem = newOrder[draggedIndex]
    newOrder.splice(draggedIndex, 1)
    newOrder.splice(index, 0, draggedItem)

    onReorder?.(newOrder)
    setDraggedIndex(index)
  }

  const handleDragEnd = () => {
    setDraggedIndex(null)
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="flex flex-col items-center gap-4 p-8 rounded-2xl glass">
          <div className="relative">
            <div className="absolute inset-0 rounded-full bg-primary/20 blur-xl animate-pulse" />
            <Loader2 className="relative h-12 w-12 text-primary animate-spin" />
          </div>
          <div className="text-center">
            <p className="font-medium text-foreground">Rendering PDF pages...</p>
            <p className="text-sm text-muted-foreground mt-1">This may take a moment for large files</p>
          </div>
        </div>
      </div>
    )
  }

  const displayOrder = pageOrder || thumbnails.map((t) => t.pageNumber)

  return (
    <div
      className={cn("grid gap-4", "grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6", className)}
    >
      {displayOrder.map((pageNum, index) => {
        const thumb = thumbnails.find((t) => t.pageNumber === pageNum)
        const rotation = rotations.get(pageNum) || 0

        return (
          <div
            key={pageNum}
            draggable={mode === "reorder"}
            onDragStart={() => handleDragStart(index)}
            onDragOver={(e) => handleDragOver(e, index)}
            onDragEnd={handleDragEnd}
            className={cn("group transition-all duration-300", draggedIndex === index && "opacity-50 scale-95")}
            style={{ animationDelay: `${index * 0.03}s` }}
          >
            <PDFPageThumbnail
              pageNumber={pageNum}
              thumbnail={thumb?.dataUrl}
              isLoading={!thumb}
              isSelected={
                mode === "select" ? selectedPages.has(pageNum) : mode === "rotate" && selectedPages.has(pageNum)
              }
              isMarkedForDeletion={mode === "delete" && markedForDeletion.has(pageNum)}
              rotation={rotation}
              showRotateControls={mode === "rotate"}
              showDeleteOverlay={mode === "delete"}
              draggable={mode === "reorder"}
              onSelect={() => onPageSelect?.(pageNum)}
              onRotateLeft={() => onPageRotateLeft?.(pageNum)}
              onRotateRight={() => onPageRotateRight?.(pageNum)}
            />
          </div>
        )
      })}
    </div>
  )
}
