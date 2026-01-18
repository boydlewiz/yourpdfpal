"use client"

import { useState, useCallback } from "react"
import { Download, Plus, X, FileText, Scissors } from "lucide-react"
import Image from "next/image"
import { ToolLayout } from "@/components/tool-layout"
import { FileDropzone } from "@/components/file-dropzone"
import { ProcessingOverlay } from "@/components/processing-overlay"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { renderPDFThumbnails, type PageThumbnail } from "@/lib/pdf-renderer"
import { loadPDFFile, splitPDF, downloadPDF, formatFileSize, type PDFFileInfo } from "@/lib/pdf-utils"

interface PageRange {
  id: string
  start: string
  end: string
}

export default function SplitPDFPage() {
  const [file, setFile] = useState<PDFFileInfo | null>(null)
  const [thumbnails, setThumbnails] = useState<PageThumbnail[]>([])
  const [isLoadingThumbnails, setIsLoadingThumbnails] = useState(false)
  const [ranges, setRanges] = useState<PageRange[]>([{ id: "1", start: "", end: "" }])
  const [status, setStatus] = useState<"idle" | "processing" | "success" | "error">("idle")
  const [statusMessage, setStatusMessage] = useState("")

  const handleFileSelected = useCallback(async (selectedFiles: File[]) => {
    if (selectedFiles.length === 0) return

    setStatus("processing")
    setStatusMessage("Loading PDF...")

    try {
      const loadedFile = await loadPDFFile(selectedFiles[0])
      setFile(loadedFile)
      setRanges([{ id: "1", start: "1", end: String(loadedFile.pageCount) }])
      setStatus("idle")

      // Load thumbnails
      setIsLoadingThumbnails(true)
      const thumbs = await renderPDFThumbnails(selectedFiles[0], { scale: 0.3, maxPages: 12 })
      setThumbnails(thumbs)
      setIsLoadingThumbnails(false)
    } catch {
      setStatus("error")
      setStatusMessage("Failed to load PDF file")
    }
  }, [])

  const addRange = () => {
    setRanges((prev) => [...prev, { id: String(Date.now()), start: "", end: "" }])
  }

  const removeRange = (id: string) => {
    if (ranges.length > 1) {
      setRanges((prev) => prev.filter((r) => r.id !== id))
    }
  }

  const updateRange = (id: string, field: "start" | "end", value: string) => {
    setRanges((prev) => prev.map((r) => (r.id === id ? { ...r, [field]: value } : r)))
  }

  const handleSplit = useCallback(async () => {
    if (!file) return

    const validRanges = ranges
      .filter((r) => r.start && r.end)
      .map((r) => ({
        start: Math.max(1, Math.min(Number.parseInt(r.start), file.pageCount)),
        end: Math.max(1, Math.min(Number.parseInt(r.end), file.pageCount)),
      }))
      .filter((r) => r.start <= r.end)

    if (validRanges.length === 0) {
      setStatus("error")
      setStatusMessage("Please enter valid page ranges")
      return
    }

    setStatus("processing")
    setStatusMessage("Splitting PDF...")

    try {
      const results = await splitPDF(file, validRanges)
      results.forEach((pdf, index) => {
        const range = validRanges[index]
        downloadPDF(pdf, `${file.name.replace(".pdf", "")}_pages_${range.start}-${range.end}.pdf`)
      })
      setStatus("success")
      setStatusMessage(`Created ${results.length} PDF file${results.length > 1 ? "s" : ""}`)
    } catch {
      setStatus("error")
      setStatusMessage("Failed to split PDF")
    }
  }, [file, ranges])

  const handleReset = useCallback(() => {
    setFile(null)
    setThumbnails([])
    setRanges([{ id: "1", start: "", end: "" }])
    setStatus("idle")
    setStatusMessage("")
  }, [])

  return (
    <ToolLayout
      title="Split PDF"
      description="Extract specific pages or split a PDF into multiple documents."
      icon={Scissors}
      color="tool-split"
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

            {/* Thumbnails preview */}
            <div className="p-4 rounded-xl bg-secondary/30 border border-border/50">
              <p className="text-sm font-medium mb-3">Page Preview</p>
              <div className="flex gap-2 overflow-x-auto pb-2">
                {isLoadingThumbnails
                  ? Array.from({ length: Math.min(file.pageCount, 12) }, (_, i) => (
                      <div key={i} className="w-16 h-22 rounded-lg bg-secondary animate-pulse shrink-0" />
                    ))
                  : thumbnails.map((thumb) => (
                      <div
                        key={thumb.pageNumber}
                        className="relative w-16 h-22 rounded-lg overflow-hidden bg-card shrink-0 border border-border/50"
                      >
                        <Image
                          src={thumb.dataUrl || "/placeholder.svg"}
                          alt={`Page ${thumb.pageNumber}`}
                          fill
                          className="object-contain"
                          unoptimized
                        />
                        <div className="absolute bottom-0.5 left-0.5 bg-background/80 rounded px-1 py-0.5 text-[9px] font-medium">
                          {thumb.pageNumber}
                        </div>
                      </div>
                    ))}
                {file.pageCount > 12 && (
                  <div className="w-16 h-22 rounded-lg bg-secondary/50 border border-border/50 shrink-0 flex items-center justify-center">
                    <span className="text-[10px] text-muted-foreground text-center px-1">+{file.pageCount - 12}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Page ranges */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-medium">Page ranges to extract</Label>
                <Button variant="outline" size="sm" onClick={addRange} className="gap-1 bg-transparent">
                  <Plus className="h-3.5 w-3.5" />
                  Add range
                </Button>
              </div>

              <div className="space-y-3">
                {ranges.map((range, index) => (
                  <div key={range.id} className="flex items-center gap-3">
                    <span className="text-sm text-muted-foreground w-8">#{index + 1}</span>
                    <div className="flex-1 flex items-center gap-3">
                      <Input
                        type="number"
                        min={1}
                        max={file.pageCount}
                        placeholder="From"
                        value={range.start}
                        onChange={(e) => updateRange(range.id, "start", e.target.value)}
                        className="h-10"
                      />
                      <span className="text-muted-foreground">to</span>
                      <Input
                        type="number"
                        min={1}
                        max={file.pageCount}
                        placeholder="To"
                        value={range.end}
                        onChange={(e) => updateRange(range.id, "end", e.target.value)}
                        className="h-10"
                      />
                    </div>
                    {ranges.length > 1 && (
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeRange(range.id)}
                        className="h-10 w-10 text-muted-foreground hover:text-destructive shrink-0"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>

              <p className="text-sm text-muted-foreground">
                Enter page numbers between 1 and {file.pageCount}. Each range creates a separate PDF.
              </p>
            </div>

            <Button onClick={handleSplit} size="lg" className="w-full gap-2">
              <Download className="h-4 w-4" />
              Split & Download
            </Button>
          </div>
        )}
      </div>
    </ToolLayout>
  )
}
