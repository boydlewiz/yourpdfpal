"use client"

import { useState, useCallback } from "react"
import { Trash2, FileText } from "lucide-react"
import { ToolLayout } from "@/components/tool-layout"
import { FileDropzone } from "@/components/file-dropzone"
import { ProcessingOverlay } from "@/components/processing-overlay"
import { Button } from "@/components/ui/button"
import { PDFPageThumbnail } from "@/components/pdf-page-thumbnail"
import { renderPDFThumbnails, type PageThumbnail } from "@/lib/pdf-renderer"
import { loadPDFFile, deletePages, downloadPDF, formatFileSize, type PDFFileInfo } from "@/lib/pdf-utils"

export default function DeletePDFPage() {
  const [file, setFile] = useState<PDFFileInfo | null>(null)
  const [thumbnails, setThumbnails] = useState<PageThumbnail[]>([])
  const [pagesToDelete, setPagesToDelete] = useState<Set<number>>(new Set())
  const [isLoadingThumbnails, setIsLoadingThumbnails] = useState(false)
  const [status, setStatus] = useState<"idle" | "processing" | "success" | "error">("idle")
  const [statusMessage, setStatusMessage] = useState("")

  const handleFileSelected = useCallback(async (selectedFiles: File[]) => {
    if (selectedFiles.length === 0) return

    console.log("[v0] File selected:", selectedFiles[0].name, "size:", selectedFiles[0].size)
    setStatus("processing")
    setStatusMessage("Loading PDF...")
    setIsLoadingThumbnails(true)

    try {
      const loadedFile = await loadPDFFile(selectedFiles[0])
      console.log("[v0] PDF loaded via loadPDFFile:", loadedFile)
      setFile(loadedFile)
      setPagesToDelete(new Set())

      // Load thumbnails
      console.log("[v0] Starting thumbnail render...")
      const thumbs = await renderPDFThumbnails(selectedFiles[0], { scale: 0.4 })
      console.log("[v0] Thumbnails rendered:", thumbs.length)
      setThumbnails(thumbs)
      setIsLoadingThumbnails(false)
      setStatus("idle")
    } catch (error) {
      console.error("[v0] Error in handleFileSelected:", error)
      setStatus("error")
      setStatusMessage("Failed to load PDF file")
      setIsLoadingThumbnails(false)
    }
  }, [])

  const togglePage = (pageNumber: number) => {
    setPagesToDelete((prev) => {
      const newSet = new Set(prev)
      if (newSet.has(pageNumber)) {
        newSet.delete(pageNumber)
      } else {
        // Can't delete all pages
        if (file && newSet.size < file.pageCount - 1) {
          newSet.add(pageNumber)
        }
      }
      return newSet
    })
  }

  const selectAll = () => {
    if (!file) return
    if (pagesToDelete.size === file.pageCount - 1) {
      setPagesToDelete(new Set())
    } else {
      // Select all except the last one (can't delete all pages)
      setPagesToDelete(new Set(Array.from({ length: file.pageCount - 1 }, (_, i) => i + 1)))
    }
  }

  const handleDelete = useCallback(async () => {
    if (!file || pagesToDelete.size === 0) return

    if (pagesToDelete.size >= file.pageCount) {
      setStatus("error")
      setStatusMessage("Cannot delete all pages")
      return
    }

    setStatus("processing")
    setStatusMessage("Removing pages...")

    try {
      const result = await deletePages(file, Array.from(pagesToDelete))
      downloadPDF(result, `${file.name.replace(".pdf", "")}_edited.pdf`)
      setStatus("success")
      setStatusMessage("Your edited PDF is ready!")
    } catch (error) {
      console.error("[v0] Error in handleDelete:", error)
      setStatus("error")
      setStatusMessage("Failed to delete pages")
    }
  }, [file, pagesToDelete])

  const handleReset = useCallback(() => {
    setFile(null)
    setThumbnails([])
    setPagesToDelete(new Set())
    setStatus("idle")
    setStatusMessage("")
  }, [])

  const remainingPages = file ? file.pageCount - pagesToDelete.size : 0

  return (
    <ToolLayout
      title="Delete Pages"
      description="Select and remove unwanted pages from your PDF document."
      icon={Trash2}
      color="tool-delete"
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

            {/* Selection controls */}
            <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-secondary/50 border border-border/50">
              <div className="flex items-center gap-3">
                <Button variant="outline" size="sm" onClick={selectAll}>
                  {pagesToDelete.size === file.pageCount - 1 ? "Deselect all" : "Select all"}
                </Button>
                {pagesToDelete.size > 0 && (
                  <span className="text-sm font-medium text-destructive">
                    {pagesToDelete.size} page{pagesToDelete.size > 1 ? "s" : ""} selected
                  </span>
                )}
              </div>
              <span className="text-sm text-muted-foreground">{remainingPages} pages will remain</span>
            </div>

            {/* Pages grid with thumbnails */}
            <div className="grid gap-3 grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-8">
              {isLoadingThumbnails
                ? Array.from({ length: file.pageCount }, (_, i) => (
                    <PDFPageThumbnail key={i + 1} pageNumber={i + 1} isLoading showDeleteOverlay />
                  ))
                : thumbnails.map((thumb) => (
                    <PDFPageThumbnail
                      key={thumb.pageNumber}
                      pageNumber={thumb.pageNumber}
                      thumbnail={thumb.dataUrl}
                      isMarkedForDeletion={pagesToDelete.has(thumb.pageNumber)}
                      showDeleteOverlay
                      onSelect={() => togglePage(thumb.pageNumber)}
                    />
                  ))}
            </div>

            <p className="text-sm text-muted-foreground text-center">Click on pages to mark them for deletion</p>

            <Button
              onClick={handleDelete}
              disabled={pagesToDelete.size === 0}
              variant={pagesToDelete.size > 0 ? "destructive" : "default"}
              size="lg"
              className="w-full gap-2"
            >
              <Trash2 className="h-4 w-4" />
              {pagesToDelete.size > 0
                ? `Delete ${pagesToDelete.size} page${pagesToDelete.size > 1 ? "s" : ""} & Download`
                : "Select pages to delete"}
            </Button>
          </div>
        )}
      </div>
    </ToolLayout>
  )
}
