"use client"

import { useState, useCallback } from "react"
import { Download, FileText, Droplets } from "lucide-react"
import Image from "next/image"
import { ToolLayout } from "@/components/tool-layout"
import { FileDropzone } from "@/components/file-dropzone"
import { ProcessingOverlay } from "@/components/processing-overlay"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { renderPDFThumbnails, type PageThumbnail } from "@/lib/pdf-renderer"
import { loadPDFFile, addWatermark, downloadPDF, formatFileSize, type PDFFileInfo } from "@/lib/pdf-utils"

export default function WatermarkPDFPage() {
  const [file, setFile] = useState<PDFFileInfo | null>(null)
  const [thumbnails, setThumbnails] = useState<PageThumbnail[]>([])
  const [isLoadingThumbnails, setIsLoadingThumbnails] = useState(false)
  const [watermarkText, setWatermarkText] = useState("CONFIDENTIAL")
  const [opacity, setOpacity] = useState([30])
  const [fontSize, setFontSize] = useState([50])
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
      const thumbs = await renderPDFThumbnails(selectedFiles[0], { scale: 0.4, maxPages: 4 })
      setThumbnails(thumbs)
      setIsLoadingThumbnails(false)
    } catch {
      setStatus("error")
      setStatusMessage("Failed to load PDF file")
    }
  }, [])

  const handleApplyWatermark = useCallback(async () => {
    if (!file || !watermarkText.trim()) return

    setStatus("processing")
    setStatusMessage("Applying watermark...")

    try {
      const result = await addWatermark(file, watermarkText, {
        opacity: opacity[0] / 100,
        fontSize: fontSize[0],
      })
      downloadPDF(result, `${file.name.replace(".pdf", "")}_watermarked.pdf`)
      setStatus("success")
      setStatusMessage("Your watermarked PDF is ready!")
    } catch {
      setStatus("error")
      setStatusMessage("Failed to apply watermark")
    }
  }, [file, watermarkText, opacity, fontSize])

  const handleReset = useCallback(() => {
    setFile(null)
    setThumbnails([])
    setWatermarkText("CONFIDENTIAL")
    setOpacity([30])
    setFontSize([50])
    setStatus("idle")
    setStatusMessage("")
  }, [])

  return (
    <ToolLayout
      title="Add Watermark"
      description="Add text watermark to all pages of your PDF document."
      icon={Droplets}
      color="tool-watermark"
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
              <div className="flex gap-2 shrink-0">
                {isLoadingThumbnails ? (
                  <div className="w-28 h-36 rounded-lg bg-secondary animate-pulse" />
                ) : (
                  thumbnails.slice(0, 1).map((thumb) => (
                    <div
                      key={thumb.pageNumber}
                      className="relative w-28 h-36 rounded-lg overflow-hidden bg-secondary border border-border/50"
                    >
                      <Image
                        src={thumb.dataUrl || "/placeholder.svg"}
                        alt={`Page ${thumb.pageNumber}`}
                        fill
                        className="object-contain"
                        unoptimized
                      />
                      {/* Watermark preview overlay */}
                      <div
                        className="absolute inset-0 flex items-center justify-center pointer-events-none"
                        style={{
                          opacity: opacity[0] / 100,
                        }}
                      >
                        <span
                          className="text-foreground font-bold transform -rotate-45 whitespace-nowrap"
                          style={{ fontSize: `${fontSize[0] / 6}px` }}
                        >
                          {watermarkText}
                        </span>
                      </div>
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

            {/* Watermark options */}
            <div className="space-y-6 p-4 rounded-xl bg-secondary/30 border border-border/50">
              <div className="space-y-2">
                <Label>Watermark Text</Label>
                <Input
                  value={watermarkText}
                  onChange={(e) => setWatermarkText(e.target.value)}
                  placeholder="Enter watermark text..."
                  className="h-11"
                />
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label>Opacity</Label>
                  <span className="text-sm text-muted-foreground">{opacity[0]}%</span>
                </div>
                <Slider value={opacity} onValueChange={setOpacity} min={10} max={80} step={5} />
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label>Font Size</Label>
                  <span className="text-sm text-muted-foreground">{fontSize[0]}pt</span>
                </div>
                <Slider value={fontSize} onValueChange={setFontSize} min={20} max={100} step={5} />
              </div>
            </div>

            <Button onClick={handleApplyWatermark} disabled={!watermarkText.trim()} size="lg" className="w-full gap-2">
              <Download className="h-4 w-4" />
              Apply Watermark & Download
            </Button>
          </div>
        )}
      </div>
    </ToolLayout>
  )
}
