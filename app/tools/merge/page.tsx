"use client"

import type React from "react"
import { useState, useCallback } from "react"
import { GripVertical, Download, Trash2, FileText, Combine, ChevronDown, ChevronUp } from "lucide-react"
import Image from "next/image"
import { ToolLayout } from "@/components/tool-layout"
import { FileDropzone } from "@/components/file-dropzone"
import { ProcessingOverlay } from "@/components/processing-overlay"
import { Button } from "@/components/ui/button"
import { renderPDFThumbnails, type PageThumbnail } from "@/lib/pdf-renderer"
import { loadPDFFile, mergePDFs, downloadPDF, formatFileSize, type PDFFileInfo } from "@/lib/pdf-utils"
import { cn } from "@/lib/utils"

interface PDFWithThumbnails extends PDFFileInfo {
  thumbnails: PageThumbnail[]
  isLoadingThumbnails: boolean
  isExpanded: boolean
}

export default function MergePDFPage() {
  const [files, setFiles] = useState<PDFWithThumbnails[]>([])
  const [status, setStatus] = useState<"idle" | "processing" | "success" | "error">("idle")
  const [statusMessage, setStatusMessage] = useState("")
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null)

  const handleFilesSelected = useCallback(async (selectedFiles: File[]) => {
    setStatus("processing")
    setStatusMessage("Loading PDF files...")

    try {
      const loadedFiles = await Promise.all(
        selectedFiles.map(async (file) => {
          const pdfInfo = await loadPDFFile(file)
          return {
            ...pdfInfo,
            thumbnails: [] as PageThumbnail[],
            isLoadingThumbnails: true,
            isExpanded: false,
          }
        }),
      )

      setFiles((prev) => [...prev, ...loadedFiles])
      setStatus("idle")

      // Load thumbnails for each file
      loadedFiles.forEach(async (pdfFile, index) => {
        try {
          const thumbs = await renderPDFThumbnails(pdfFile.file, { scale: 0.3, maxPages: 4 })
          setFiles((prev) =>
            prev.map((f) =>
              f.name === pdfFile.name && f.size === pdfFile.size
                ? { ...f, thumbnails: thumbs, isLoadingThumbnails: false }
                : f,
            ),
          )
        } catch (error) {
          console.error("Failed to load thumbnails:", error)
        }
      })
    } catch {
      setStatus("error")
      setStatusMessage("Failed to load PDF files")
    }
  }, [])

  const handleRemoveFile = useCallback((index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index))
  }, [])

  const toggleExpand = (index: number) => {
    setFiles((prev) => prev.map((f, i) => (i === index ? { ...f, isExpanded: !f.isExpanded } : f)))
  }

  const handleDragStart = (index: number) => {
    setDraggedIndex(index)
  }

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault()
    if (draggedIndex === null || draggedIndex === index) return

    setFiles((prev) => {
      const newFiles = [...prev]
      const draggedFile = newFiles[draggedIndex]
      newFiles.splice(draggedIndex, 1)
      newFiles.splice(index, 0, draggedFile)
      return newFiles
    })
    setDraggedIndex(index)
  }

  const handleDragEnd = () => {
    setDraggedIndex(null)
  }

  const handleMerge = useCallback(async () => {
    if (files.length < 2) return

    setStatus("processing")
    setStatusMessage("Merging PDF files...")

    try {
      const mergedPdf = await mergePDFs(files)
      downloadPDF(mergedPdf, "merged-document.pdf")
      setStatus("success")
      setStatusMessage("Your merged PDF is ready!")
    } catch {
      setStatus("error")
      setStatusMessage("Failed to merge PDF files")
    }
  }, [files])

  const handleReset = useCallback(() => {
    setFiles([])
    setStatus("idle")
    setStatusMessage("")
  }, [])

  const totalPages = files.reduce((sum, f) => sum + f.pageCount, 0)
  const totalSize = files.reduce((sum, f) => sum + f.size, 0)

  return (
    <ToolLayout
      title="Merge PDF"
      description="Combine multiple PDF files into a single document. Drag to reorder."
      icon={Combine}
      color="tool-merge"
    >
      <ProcessingOverlay status={status} message={statusMessage} onReset={handleReset} />

      <div className="space-y-6">
        <FileDropzone accept=".pdf" multiple maxFiles={20} onFilesSelected={handleFilesSelected} selectedFiles={[]} />

        {files.length > 0 && (
          <div className="space-y-4 animate-slide-up">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">
                  {files.length} files • {totalPages} pages • {formatFileSize(totalSize)}
                </p>
              </div>
              <Button variant="ghost" size="sm" onClick={handleReset} className="text-muted-foreground">
                Clear all
              </Button>
            </div>

            <div className="space-y-2">
              {files.map((file, index) => (
                <div
                  key={`${file.name}-${index}`}
                  draggable
                  onDragStart={() => handleDragStart(index)}
                  onDragOver={(e) => handleDragOver(e, index)}
                  onDragEnd={handleDragEnd}
                  className={cn(
                    "rounded-xl border border-border/50 bg-card cursor-grab active:cursor-grabbing transition-all overflow-hidden",
                    draggedIndex === index && "opacity-50 scale-[0.98]",
                  )}
                >
                  {/* File header */}
                  <div className="flex items-center gap-3 p-4">
                    <GripVertical className="h-5 w-5 text-muted-foreground shrink-0" />
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 shrink-0">
                      <FileText className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{file.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {file.pageCount} pages • {formatFileSize(file.size)}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 shrink-0"
                      onClick={(e) => {
                        e.stopPropagation()
                        toggleExpand(index)
                      }}
                    >
                      {file.isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground hover:text-destructive shrink-0"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleRemoveFile(index)
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>

                  {/* Thumbnails preview */}
                  {file.isExpanded && (
                    <div className="px-4 pb-4 pt-0">
                      <div className="flex gap-2 overflow-x-auto pb-2">
                        {file.isLoadingThumbnails ? (
                          <div className="flex gap-2">
                            {[1, 2, 3, 4].map((i) => (
                              <div key={i} className="w-20 h-28 rounded-lg bg-secondary animate-pulse shrink-0" />
                            ))}
                          </div>
                        ) : (
                          file.thumbnails.map((thumb) => (
                            <div
                              key={thumb.pageNumber}
                              className="relative w-20 h-28 rounded-lg overflow-hidden bg-secondary shrink-0 border border-border/50"
                            >
                              <Image
                                src={thumb.dataUrl || "/placeholder.svg"}
                                alt={`Page ${thumb.pageNumber}`}
                                fill
                                className="object-contain"
                                unoptimized
                              />
                              <div className="absolute bottom-1 left-1 bg-background/80 rounded px-1 py-0.5 text-[10px] font-medium">
                                {thumb.pageNumber}
                              </div>
                            </div>
                          ))
                        )}
                        {file.pageCount > 4 && !file.isLoadingThumbnails && (
                          <div className="w-20 h-28 rounded-lg bg-secondary/50 border border-border/50 shrink-0 flex items-center justify-center">
                            <span className="text-xs text-muted-foreground">+{file.pageCount - 4} more</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Add more files */}
            <FileDropzone
              accept=".pdf"
              multiple
              maxFiles={20 - files.length}
              onFilesSelected={handleFilesSelected}
              compact
            />

            <Button onClick={handleMerge} disabled={files.length < 2} size="lg" className="w-full gap-2">
              <Download className="h-4 w-4" />
              Merge & Download
            </Button>

            {files.length < 2 && (
              <p className="text-sm text-center text-muted-foreground">Add at least 2 files to merge</p>
            )}
          </div>
        )}
      </div>
    </ToolLayout>
  )
}
