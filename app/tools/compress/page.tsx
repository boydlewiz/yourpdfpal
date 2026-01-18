"use client"

import { useState, useCallback } from "react"
import { Download, FileText, FileDown, TrendingDown } from "lucide-react"
import Image from "next/image"
import { ToolLayout } from "@/components/tool-layout"
import { FileDropzone } from "@/components/file-dropzone"
import { ProcessingOverlay } from "@/components/processing-overlay"
import { Button } from "@/components/ui/button"
import { renderPDFThumbnails, type PageThumbnail } from "@/lib/pdf-renderer"
import { loadPDFFile, compressPDF, downloadPDF, formatFileSize, type PDFFileInfo } from "@/lib/pdf-utils"

export default function CompressPDFPage() {
  const [file, setFile] = useState<PDFFileInfo | null>(null)
  const [thumbnails, setThumbnails] = useState<PageThumbnail[]>([])
  const [isLoadingThumbnails, setIsLoadingThumbnails] = useState(false)
  const [compressedSize, setCompressedSize] = useState<number | null>(null)
  const [compressedData, setCompressedData] = useState<Uint8Array | null>(null)
  const [status, setStatus] = useState<"idle" | "processing" | "success" | "error">("idle")
  const [statusMessage, setStatusMessage] = useState("")

  const handleFileSelected = useCallback(async (selectedFiles: File[]) => {
    if (selectedFiles.length === 0) return

    setStatus("processing")
    setStatusMessage("Loading PDF...")

    try {
      const loadedFile = await loadPDFFile(selectedFiles[0])
      setFile(loadedFile)
      setCompressedSize(null)
      setCompressedData(null)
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

  const handleCompress = useCallback(async () => {
    if (!file) return

    setStatus("processing")
    setStatusMessage("Compressing PDF...")

    try {
      const compressed = await compressPDF(file)
      setCompressedData(compressed)
      setCompressedSize(compressed.length)
      setStatus("idle")
    } catch {
      setStatus("error")
      setStatusMessage("Failed to compress PDF")
    }
  }, [file])

  const handleDownload = useCallback(() => {
    if (!compressedData || !file) return
    downloadPDF(compressedData, `${file.name.replace(".pdf", "")}_compressed.pdf`)
    setStatus("success")
    setStatusMessage("Your compressed PDF is ready!")
  }, [compressedData, file])

  const handleReset = useCallback(() => {
    setFile(null)
    setThumbnails([])
    setCompressedSize(null)
    setCompressedData(null)
    setStatus("idle")
    setStatusMessage("")
  }, [])

  const savings = file && compressedSize ? Math.round(((file.size - compressedSize) / file.size) * 100) : 0

  return (
    <ToolLayout
      title="Compress PDF"
      description="Reduce PDF file size while maintaining quality."
      icon={FileDown}
      color="tool-compress"
    >
      <ProcessingOverlay status={status} message={statusMessage} onReset={handleReset} />

      <div className="space-y-6">
        {!file ? (
          <FileDropzone accept=".pdf" multiple={false} onFilesSelected={handleFileSelected} />
        ) : (
          <div className="space-y-6 animate-slide-up">
            {/* File info with preview */}
            <div className="p-6 rounded-xl border border-border/50 bg-card">
              <div className="flex flex-col sm:flex-row items-start gap-6">
                {/* Thumbnails */}
                <div className="flex gap-2 shrink-0">
                  {isLoadingThumbnails ? (
                    <div className="w-24 h-32 rounded-lg bg-secondary animate-pulse" />
                  ) : (
                    thumbnails.slice(0, 1).map((thumb) => (
                      <div
                        key={thumb.pageNumber}
                        className="relative w-24 h-32 rounded-lg overflow-hidden bg-secondary border border-border/50"
                      >
                        <Image
                          src={thumb.dataUrl || "/placeholder.svg"}
                          alt={`Page ${thumb.pageNumber}`}
                          fill
                          className="object-contain"
                          unoptimized
                        />
                      </div>
                    ))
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
                      <p className="text-sm text-muted-foreground">{file.pageCount} pages</p>
                    </div>
                  </div>

                  {/* Size comparison */}
                  <div className="mt-4 grid grid-cols-2 gap-4">
                    <div className="p-3 rounded-lg bg-secondary/50">
                      <p className="text-xs text-muted-foreground mb-1">Original size</p>
                      <p className="text-lg font-semibold">{formatFileSize(file.size)}</p>
                    </div>
                    <div className="p-3 rounded-lg bg-secondary/50">
                      <p className="text-xs text-muted-foreground mb-1">Compressed size</p>
                      {compressedSize ? (
                        <div className="flex items-center gap-2">
                          <p className="text-lg font-semibold">{formatFileSize(compressedSize)}</p>
                          {savings > 0 && (
                            <span className="flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400">
                              <TrendingDown className="h-3 w-3" />
                              {savings}%
                            </span>
                          )}
                        </div>
                      ) : (
                        <p className="text-lg font-semibold text-muted-foreground">--</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex justify-end">
                <Button variant="outline" size="sm" onClick={handleReset}>
                  Change file
                </Button>
              </div>
            </div>

            {/* Actions */}
            {!compressedData ? (
              <Button onClick={handleCompress} size="lg" className="w-full gap-2">
                <FileDown className="h-4 w-4" />
                Compress PDF
              </Button>
            ) : (
              <div className="space-y-3">
                {savings > 0 ? (
                  <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-center">
                    <p className="text-sm text-emerald-700 dark:text-emerald-300">
                      File size reduced by <span className="font-semibold">{savings}%</span>
                    </p>
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-center">
                    <p className="text-sm text-amber-700 dark:text-amber-300">This PDF is already well optimized</p>
                  </div>
                )}
                <Button onClick={handleDownload} size="lg" className="w-full gap-2">
                  <Download className="h-4 w-4" />
                  Download Compressed PDF
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </ToolLayout>
  )
}
