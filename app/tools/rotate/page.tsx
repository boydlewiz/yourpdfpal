"use client"

import { useState, useCallback } from "react"
import { Download, RotateCw, RotateCcw, FileText } from "lucide-react"
import { ToolLayout } from "@/components/tool-layout"
import { FileDropzone } from "@/components/file-dropzone"
import { ProcessingOverlay } from "@/components/processing-overlay"
import { Button } from "@/components/ui/button"
import { PDFPageThumbnail } from "@/components/pdf-page-thumbnail"
import { renderPDFThumbnails, type PageThumbnail } from "@/lib/pdf-renderer"
import { loadPDFFile, rotatePages, downloadPDF, formatFileSize, type PDFFileInfo } from "@/lib/pdf-utils"

export default function RotatePDFPage() {
  const [file, setFile] = useState<PDFFileInfo | null>(null)
  const [thumbnails, setThumbnails] = useState<PageThumbnail[]>([])
  const [rotations, setRotations] = useState<Map<number, number>>(new Map())
  const [selectedPages, setSelectedPages] = useState<Set<number>>(new Set())
  const [isLoadingThumbnails, setIsLoadingThumbnails] = useState(false)
  const [status, setStatus] = useState<"idle" | "processing" | "success" | "error">("idle")
  const [statusMessage, setStatusMessage] = useState("")

  const handleFileSelected = useCallback(async (selectedFiles: File[]) => {
    if (selectedFiles.length === 0) return

    setStatus("processing")
    setStatusMessage("Loading PDF...")

    try {
      const loadedFile = await loadPDFFile(selectedFiles[0])
      setFile(loadedFile)
      setRotations(new Map())
      setSelectedPages(new Set())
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

  const togglePageSelection = (pageNumber: number) => {
    setSelectedPages((prev) => {
      const newSet = new Set(prev)
      if (newSet.has(pageNumber)) {
        newSet.delete(pageNumber)
      } else {
        newSet.add(pageNumber)
      }
      return newSet
    })
  }

  const selectAll = () => {
    if (!file) return
    if (selectedPages.size === file.pageCount) {
      setSelectedPages(new Set())
    } else {
      setSelectedPages(new Set(Array.from({ length: file.pageCount }, (_, i) => i + 1)))
    }
  }

  const rotateSelected = (degrees: number) => {
    if (selectedPages.size === 0) return
    setRotations((prev) => {
      const newRotations = new Map(prev)
      selectedPages.forEach((pageNum) => {
        const current = newRotations.get(pageNum) || 0
        newRotations.set(pageNum, (current + degrees + 360) % 360)
      })
      return newRotations
    })
  }

  const rotateSingle = (pageNumber: number, degrees: number) => {
    setRotations((prev) => {
      const newRotations = new Map(prev)
      const current = newRotations.get(pageNumber) || 0
      newRotations.set(pageNumber, (current + degrees + 360) % 360)
      return newRotations
    })
  }

  const handleSave = useCallback(async () => {
    if (!file) return

    const changedRotations = Array.from(rotations.entries())
      .filter(([_, rotation]) => rotation !== 0)
      .map(([pageIndex, rotation]) => ({ pageIndex: pageIndex - 1, rotation }))

    if (changedRotations.length === 0) {
      setStatus("error")
      setStatusMessage("No rotations applied")
      return
    }

    setStatus("processing")
    setStatusMessage("Rotating pages...")

    try {
      const rotatedPdf = await rotatePages(file, changedRotations)
      downloadPDF(rotatedPdf, `${file.name.replace(".pdf", "")}_rotated.pdf`)
      setStatus("success")
      setStatusMessage("Your rotated PDF is ready!")
    } catch {
      setStatus("error")
      setStatusMessage("Failed to rotate pages")
    }
  }, [file, rotations])

  const handleReset = useCallback(() => {
    setFile(null)
    setThumbnails([])
    setRotations(new Map())
    setSelectedPages(new Set())
    setStatus("idle")
    setStatusMessage("")
  }, [])

  const hasChanges = Array.from(rotations.values()).some((r) => r !== 0)

  return (
    <ToolLayout
      title="Rotate Pages"
      description="Rotate individual pages or entire documents. Fix orientation issues."
      icon={RotateCw}
      color="tool-rotate"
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

            {/* Bulk actions */}
            <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-secondary/50 border border-border/50">
              <div className="flex items-center gap-3">
                <Button variant="outline" size="sm" onClick={selectAll}>
                  {selectedPages.size === file.pageCount ? "Deselect all" : "Select all"}
                </Button>
                {selectedPages.size > 0 && (
                  <span className="text-sm text-muted-foreground">{selectedPages.size} selected</span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground mr-2">Rotate selected:</span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => rotateSelected(-90)}
                  disabled={selectedPages.size === 0}
                  className="gap-1"
                >
                  <RotateCcw className="h-4 w-4" />
                  Left
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => rotateSelected(90)}
                  disabled={selectedPages.size === 0}
                  className="gap-1"
                >
                  <RotateCw className="h-4 w-4" />
                  Right
                </Button>
              </div>
            </div>

            {/* Pages grid with thumbnails */}
            <div className="grid gap-3 grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-8">
              {isLoadingThumbnails
                ? Array.from({ length: file.pageCount }, (_, i) => (
                    <PDFPageThumbnail key={i + 1} pageNumber={i + 1} isLoading showRotateControls />
                  ))
                : thumbnails.map((thumb) => (
                    <PDFPageThumbnail
                      key={thumb.pageNumber}
                      pageNumber={thumb.pageNumber}
                      thumbnail={thumb.dataUrl}
                      isSelected={selectedPages.has(thumb.pageNumber)}
                      rotation={rotations.get(thumb.pageNumber) || 0}
                      showRotateControls
                      onSelect={() => togglePageSelection(thumb.pageNumber)}
                      onRotateLeft={() => rotateSingle(thumb.pageNumber, -90)}
                      onRotateRight={() => rotateSingle(thumb.pageNumber, 90)}
                    />
                  ))}
            </div>

            <p className="text-sm text-muted-foreground text-center">
              Click pages to select them, then use the bulk rotate buttons or rotate individually
            </p>

            <Button onClick={handleSave} disabled={!hasChanges} size="lg" className="w-full gap-2">
              <Download className="h-4 w-4" />
              {hasChanges ? "Save & Download" : "No rotations applied"}
            </Button>
          </div>
        )}
      </div>
    </ToolLayout>
  )
}
