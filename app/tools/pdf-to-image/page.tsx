"use client"

import { useState, useCallback } from "react"
import { Download, FileText, ImageIcon } from "lucide-react"
import Image from "next/image"
import { ToolLayout } from "@/components/tool-layout"
import { FileDropzone } from "@/components/file-dropzone"
import { ProcessingOverlay } from "@/components/processing-overlay"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { renderPDFThumbnails, type PageThumbnail } from "@/lib/pdf-renderer"
import { loadPDFFile, formatFileSize, type PDFFileInfo } from "@/lib/pdf-utils"

export default function PDFToImagePage() {
  const [file, setFile] = useState<PDFFileInfo | null>(null)
  const [thumbnails, setThumbnails] = useState<PageThumbnail[]>([])
  const [isLoadingThumbnails, setIsLoadingThumbnails] = useState(false)
  const [format, setFormat] = useState<"png" | "jpeg">("png")
  const [quality, setQuality] = useState<"low" | "medium" | "high">("medium")
  const [convertedImages, setConvertedImages] = useState<{ dataUrl: string; name: string }[]>([])
  const [status, setStatus] = useState<"idle" | "processing" | "success" | "error">("idle")
  const [statusMessage, setStatusMessage] = useState("")

  const handleFileSelected = useCallback(async (selectedFiles: File[]) => {
    if (selectedFiles.length === 0) return

    setStatus("processing")
    setStatusMessage("Loading PDF...")

    try {
      const loadedFile = await loadPDFFile(selectedFiles[0])
      setFile(loadedFile)
      setConvertedImages([])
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

  const handleConvert = useCallback(async () => {
    if (!file) return

    setStatus("processing")
    setStatusMessage("Converting pages to images...")

    try {
      const scale = quality === "low" ? 1 : quality === "medium" ? 1.5 : 2
      const images = await renderPDFThumbnails(file.file, { scale })

      const converted = images.map((img, i) => ({
        dataUrl: img.dataUrl,
        name: `${file.name.replace(".pdf", "")}_page_${i + 1}.${format}`,
      }))

      setConvertedImages(converted)
      setStatus("idle")
    } catch {
      setStatus("error")
      setStatusMessage("Failed to convert PDF")
    }
  }, [file, format, quality])

  const handleDownloadAll = useCallback(() => {
    convertedImages.forEach((img) => {
      const link = document.createElement("a")
      link.href = img.dataUrl
      link.download = img.name
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    })
    setStatus("success")
    setStatusMessage("Images downloaded!")
  }, [convertedImages])

  const handleDownloadSingle = (img: { dataUrl: string; name: string }) => {
    const link = document.createElement("a")
    link.href = img.dataUrl
    link.download = img.name
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const handleReset = useCallback(() => {
    setFile(null)
    setThumbnails([])
    setConvertedImages([])
    setStatus("idle")
    setStatusMessage("")
  }, [])

  return (
    <ToolLayout
      title="PDF to Image"
      description="Convert PDF pages to high-quality PNG or JPEG images."
      icon={ImageIcon}
      color="tool-convert"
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

            {/* Preview */}
            {!convertedImages.length && (
              <div className="p-4 rounded-xl bg-secondary/30 border border-border/50">
                <p className="text-sm font-medium mb-3">Page Preview</p>
                <div className="flex gap-2 overflow-x-auto pb-2">
                  {isLoadingThumbnails
                    ? Array.from({ length: Math.min(file.pageCount, 6) }, (_, i) => (
                        <div key={i} className="w-20 h-28 rounded-lg bg-secondary animate-pulse shrink-0" />
                      ))
                    : thumbnails.slice(0, 6).map((thumb) => (
                        <div
                          key={thumb.pageNumber}
                          className="relative w-20 h-28 rounded-lg overflow-hidden bg-card shrink-0 border border-border/50"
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
                  {file.pageCount > 6 && (
                    <div className="w-20 h-28 rounded-lg bg-secondary/50 border border-border/50 shrink-0 flex items-center justify-center">
                      <span className="text-[10px] text-muted-foreground">+{file.pageCount - 6}</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Conversion options */}
            {!convertedImages.length && (
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Output Format</Label>
                  <Select value={format} onValueChange={(v) => setFormat(v as "png" | "jpeg")}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="png">PNG (Lossless)</SelectItem>
                      <SelectItem value="jpeg">JPEG (Smaller size)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Quality</Label>
                  <Select value={quality} onValueChange={(v) => setQuality(v as "low" | "medium" | "high")}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low (Fast)</SelectItem>
                      <SelectItem value="medium">Medium (Balanced)</SelectItem>
                      <SelectItem value="high">High (Best quality)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}

            {/* Converted images grid */}
            {convertedImages.length > 0 && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <p className="font-medium">{convertedImages.length} images ready</p>
                  <Button variant="outline" size="sm" onClick={() => setConvertedImages([])}>
                    Convert again
                  </Button>
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3">
                  {convertedImages.map((img, i) => (
                    <div
                      key={i}
                      className="relative group rounded-xl border-2 border-border/50 bg-card overflow-hidden hover:border-border transition-all"
                    >
                      <div className="aspect-[3/4] relative">
                        <Image
                          src={img.dataUrl || "/placeholder.svg"}
                          alt={`Page ${i + 1}`}
                          fill
                          className="object-contain"
                          unoptimized
                        />
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => handleDownloadSingle(img)}
                          className="absolute bottom-2 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity text-xs h-7"
                        >
                          <Download className="h-3 w-3 mr-1" />
                          Save
                        </Button>
                      </div>
                      <div className="p-2 text-center border-t border-border/50">
                        <span className="text-xs font-medium">Page {i + 1}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Action buttons */}
            {!convertedImages.length ? (
              <Button onClick={handleConvert} size="lg" className="w-full gap-2">
                <ImageIcon className="h-4 w-4" />
                Convert to Images
              </Button>
            ) : (
              <Button onClick={handleDownloadAll} size="lg" className="w-full gap-2">
                <Download className="h-4 w-4" />
                Download All Images
              </Button>
            )}
          </div>
        )}
      </div>
    </ToolLayout>
  )
}
