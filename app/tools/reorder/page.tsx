"use client"

import type React from "react"
import { useState, useCallback } from "react"
import { Download, ArrowUpDown, FileText, Undo2 } from "lucide-react"
import { ToolLayout } from "@/components/tool-layout"
import { FileDropzone } from "@/components/file-dropzone"
import { ProcessingOverlay } from "@/components/processing-overlay"
import { Button } from "@/components/ui/button"
import { PDFPageThumbnail } from "@/components/pdf-page-thumbnail"
import { renderPDFThumbnails, type PageThumbnail } from "@/lib/pdf-renderer"
import { loadPDFFile, reorderPages, downloadPDF, formatFileSize, type PDFFileInfo } from "@/lib/pdf-utils"

export default function ReorderPDFPage() {
  const [file, setFile] = useState<PDFFileInfo | null>(null)
  const [thumbnails, setThumbnails] = useState<PageThumbnail[]>([])
  const [pageOrder, setPageOrder] = useState<number[]>([])
  const [isLoadingThumbnails, setIsLoadingThumbnails] = useState(false)
  const [status, setStatus] = useState<"idle" | "processing" | "success" | "error">("idle")
  const [statusMessage, setStatusMessage] = useState("")
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null)

  const handleFileSelected = useCallback(async (selectedFiles: File[]) => {
    if (selectedFiles.length === 0) return

    setStatus("processing")
    setStatusMessage("Loading PDF...")

    try {
      const loadedFile = await loadPDFFile(selectedFiles[0])
      setFile(loadedFile)
      setPageOrder(Array.from({ length: loadedFile.pageCount }, (_, i) => i + 1))
      setStatus("idle")

      // Load thumbnails
      setIsLoadingThumbnails(true)
      const thumbs = await renderPDFThumbnails(selectedFiles[0], { scale: 0.4 })
      setThumbnails(thumbs)
      setIsLoadingThumbnails(false)
    } catch {
      setStatus("error")
      setStatusMessage("Failed to load PDF file")
    }
  }, [])

  const handleDragStart = (index: number) => {
    setDraggedIndex(index)
  }

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault()
    if (draggedIndex === null || draggedIndex === index) return

    setPageOrder((prev) => {
      const newOrder = [...prev]
      const draggedItem = newOrder[draggedIndex]
      newOrder.splice(draggedIndex, 1)
      newOrder.splice(index, 0, draggedItem)
      return newOrder
    })
    setDraggedIndex(index)
  }

  const handleDragEnd = () => {
    setDraggedIndex(null)
  }

  const resetOrder = () => {
    if (!file) return
    setPageOrder(Array.from({ length: file.pageCount }, (_, i) => i + 1))
  }

  const handleReorder = useCallback(async () => {
    if (!file || pageOrder.length === 0) return

    setStatus("processing")
    setStatusMessage("Reordering pages...")

    try {
      const reorderedPdf = await reorderPages(file, pageOrder)
      downloadPDF(reorderedPdf, `${file.name.replace(".pdf", "")}_reordered.pdf`)
      setStatus("success")
      setStatusMessage("Your reordered PDF is ready!")
    } catch {
      setStatus("error")
      setStatusMessage("Failed to reorder pages")
    }
  }, [file, pageOrder])

  const handleReset = useCallback(() => {
    setFile(null)
    setThumbnails([])
    setPageOrder([])
    setStatus("idle")
    setStatusMessage("")
  }, [])

  const hasChanges = file ? pageOrder.some((p, i) => p !== i + 1) : false

  return (
    <ToolLayout
      title="Reorder Pages"
      description="Drag and drop to rearrange PDF pages in any order you want."
      icon={ArrowUpDown}
      color="tool-reorder"
    >
      <ProcessingOverlay status={status} message={statusMessage} onReset={handleReset} />

      <div className="space-y-6">
        {!file ? (
          <FileDropzone accept=".pdf" multiple={false} onFilesSelected={handleFileSelected} />
        ) : (
          <div className="space-y-6 animate-slide-up">
            {/* File info */}
            <div className="flex items-center gap-4 p-4 rounded-xl border border-border/50 bg-card">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 shrink-0">
                <FileText className="h-6 w-6 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{file.name}</p>
                <p className="text-sm text-muted-foreground">
                  {file.pageCount} pages • {formatFileSize(file.size)}
                </p>
              </div>
              <Button variant="outline" size="sm" onClick={handleReset}>
                Change file
              </Button>
            </div>

            {/* Controls */}
            <div className="flex items-center justify-between gap-4 p-4 rounded-xl bg-secondary/50 border border-border/50">
              <p className="text-sm text-muted-foreground">
                Drag pages to reorder them. The number shows the original page position.
              </p>
              {hasChanges && (
                <Button variant="outline" size="sm" onClick={resetOrder} className="gap-2 shrink-0 bg-transparent">
                  <Undo2 className="h-4 w-4" />
                  Reset
                </Button>
              )}
            </div>

            {/* Pages grid with thumbnails */}
            <div className="grid gap-3 grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-8">
              {isLoadingThumbnails
                ? Array.from({ length: file.pageCount }, (_, i) => (
                    <PDFPageThumbnail key={i + 1} pageNumber={i + 1} isLoading draggable />
                  ))
                : pageOrder.map((pageNum, index) => {
                    const thumb = thumbnails.find((t) => t.pageNumber === pageNum)
                    return (
                      <div
                        key={`${pageNum}-${index}`}
                        draggable
                        onDragStart={() => handleDragStart(index)}
                        onDragOver={(e) => handleDragOver(e, index)}
                        onDragEnd={handleDragEnd}
                        className={`transition-all ${draggedIndex === index ? "opacity-50 scale-95" : ""}`}
                      >
                        <PDFPageThumbnail
                          pageNumber={pageNum}
                          thumbnail={thumb?.dataUrl}
                          draggable
                          className="cursor-grab active:cursor-grabbing"
                        />
                      </div>
                    )
                  })}
            </div>

            <Button onClick={handleReorder} disabled={!hasChanges} size="lg" className="w-full gap-2">
              <Download className="h-4 w-4" />
              {hasChanges ? "Save & Download" : "No changes made"}
            </Button>
          </div>
        )}
      </div>
    </ToolLayout>
  )
}
