"use client"

import { useState, useCallback } from "react"
import { Download, FileText, FileType } from "lucide-react"
import Image from "next/image"
import { ToolLayout } from "@/components/tool-layout"
import { FileDropzone } from "@/components/file-dropzone"
import { ProcessingOverlay } from "@/components/processing-overlay"
import { Button } from "@/components/ui/button"
import { renderPDFThumbnails, type PageThumbnail } from "@/lib/pdf-renderer"
import { loadPDFFile, formatFileSize, type PDFFileInfo } from "@/lib/pdf-utils"

export default function PDFToWordPage() {
  const [file, setFile] = useState<PDFFileInfo | null>(null)
  const [thumbnails, setThumbnails] = useState<PageThumbnail[]>([])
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
      setStatus("idle")

      // Load thumbnails
      setIsLoadingThumbnails(true)
      const thumbs = await renderPDFThumbnails(selectedFiles[0], { scale: 0.3, maxPages: 4 })
      setThumbnails(thumbs)
      setIsLoadingThumbnails(false)
    } catch {
      setStatus("error")
      setStatusMessage("Failed to load PDF file")
    }
  }, [])

  const handleConvert = useCallback(async () => {
    if (!file) return

    setStatus("processing")
    setStatusMessage("Converting to Word format...")

    // PDF to Word requires OCR and complex text extraction
    // This is a placeholder - in production you'd use a service like Adobe PDF Services API
    setTimeout(() => {
      setStatus("error")
      setStatusMessage("PDF to Word conversion requires server-side processing with OCR. This feature is coming soon!")
    }, 2000)
  }, [file])

  const handleReset = useCallback(() => {
    setFile(null)
    setThumbnails([])
    setStatus("idle")
    setStatusMessage("")
  }, [])

  return (
    <ToolLayout
      title="PDF to Word"
      description="Convert PDF documents to editable Word format."
      icon={FileType}
      color="tool-convert"
    >
      <ProcessingOverlay status={status} message={statusMessage} onReset={handleReset} />

      <div className="space-y-6">
        {!file ? (
          <FileDropzone accept=".pdf" multiple={false} onFilesSelected={handleFileSelected} />
        ) : (
          <div className="space-y-6 animate-slide-up">
            {/* File info with preview */}
            <div className="flex flex-col sm:flex-row gap-6 p-4 rounded-xl border border-border/50 bg-card">
              {/* Thumbnails */}
              <div className="flex gap-2 shrink-0 overflow-x-auto">
                {isLoadingThumbnails
                  ? Array.from({ length: Math.min(file.pageCount, 4) }, (_, i) => (
                      <div key={i} className="w-20 h-28 rounded-lg bg-secondary animate-pulse shrink-0" />
                    ))
                  : thumbnails.map((thumb) => (
                      <div
                        key={thumb.pageNumber}
                        className="relative w-20 h-28 rounded-lg overflow-hidden bg-secondary border border-border/50 shrink-0"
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
                {file.pageCount > 4 && (
                  <div className="w-20 h-28 rounded-lg bg-secondary/50 border border-border/50 shrink-0 flex items-center justify-center">
                    <span className="text-xs text-muted-foreground">+{file.pageCount - 4}</span>
                  </div>
                )}
              </div>

              {/* File details */}
              <div className="flex-1">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 shrink-0">
                    <FileText className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{file.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {file.pageCount} pages • {formatFileSize(file.size)}
                    </p>
                  </div>
                </div>
                <div className="mt-4 flex justify-end">
                  <Button variant="outline" size="sm" onClick={handleReset}>
                    Change file
                  </Button>
                </div>
              </div>
            </div>

            {/* Conversion info */}
            <div className="p-4 rounded-xl bg-secondary/30 border border-border/50">
              <div className="flex items-center gap-3 mb-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500/10">
                  <FileType className="h-5 w-5 text-blue-500" />
                </div>
                <div>
                  <p className="font-medium">Convert to Word Document</p>
                  <p className="text-sm text-muted-foreground">Output: .docx format</p>
                </div>
              </div>
              <ul className="text-sm text-muted-foreground space-y-1 ml-13">
                <li>• Preserves text formatting and layout</li>
                <li>• Extracts images and tables</li>
                <li>• Fully editable in Microsoft Word</li>
              </ul>
            </div>

            <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20">
              <p className="text-sm text-amber-700 dark:text-amber-300">
                Note: PDF to Word conversion requires OCR technology and server-side processing. This feature is coming
                soon!
              </p>
            </div>

            <Button onClick={handleConvert} size="lg" className="w-full gap-2">
              <Download className="h-4 w-4" />
              Convert to Word
            </Button>
          </div>
        )}
      </div>
    </ToolLayout>
  )
}
