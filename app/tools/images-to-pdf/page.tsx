"use client"

import type React from "react"
import { useState, useCallback } from "react"
import { Download, GripVertical, Trash2, ImageIcon } from "lucide-react"
import Image from "next/image"
import { ToolLayout } from "@/components/tool-layout"
import { FileDropzone } from "@/components/file-dropzone"
import { ProcessingOverlay } from "@/components/processing-overlay"
import { Button } from "@/components/ui/button"
import { imagesToPDF, downloadPDF, formatFileSize } from "@/lib/pdf-utils"

interface ImageFile {
  id: string
  file: File
  preview: string
  width: number
  height: number
}

export default function ImagesToPDFPage() {
  const [images, setImages] = useState<ImageFile[]>([])
  const [status, setStatus] = useState<"idle" | "processing" | "success" | "error">("idle")
  const [statusMessage, setStatusMessage] = useState("")
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null)

  const handleFilesSelected = useCallback(async (selectedFiles: File[]) => {
    setStatus("processing")
    setStatusMessage("Loading images...")

    try {
      const loadedImages = await Promise.all(
        selectedFiles.map(async (file) => {
          return new Promise<ImageFile>((resolve, reject) => {
            const reader = new FileReader()
            reader.onload = (e) => {
              const img = document.createElement("img")
              img.onload = () => {
                resolve({
                  id: `${file.name}-${Date.now()}-${Math.random()}`,
                  file,
                  preview: e.target?.result as string,
                  width: img.width,
                  height: img.height,
                })
              }
              img.onerror = reject
              img.src = e.target?.result as string
            }
            reader.onerror = reject
            reader.readAsDataURL(file)
          })
        }),
      )
      setImages((prev) => [...prev, ...loadedImages])
      setStatus("idle")
    } catch {
      setStatus("error")
      setStatusMessage("Failed to load images")
    }
  }, [])

  const handleRemoveImage = (id: string) => {
    setImages((prev) => prev.filter((img) => img.id !== id))
  }

  const handleDragStart = (index: number) => {
    setDraggedIndex(index)
  }

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault()
    if (draggedIndex === null || draggedIndex === index) return

    setImages((prev) => {
      const newImages = [...prev]
      const draggedImage = newImages[draggedIndex]
      newImages.splice(draggedIndex, 1)
      newImages.splice(index, 0, draggedImage)
      return newImages
    })
    setDraggedIndex(index)
  }

  const handleDragEnd = () => {
    setDraggedIndex(null)
  }

  const handleConvert = useCallback(async () => {
    if (images.length === 0) return

    setStatus("processing")
    setStatusMessage("Creating PDF...")

    try {
      const imageData = images.map((img) => ({
        dataUrl: img.preview,
        width: img.width,
        height: img.height,
      }))
      const pdfBytes = await imagesToPDF(imageData)
      downloadPDF(pdfBytes, "images-to-pdf.pdf")
      setStatus("success")
      setStatusMessage("Your PDF is ready!")
    } catch {
      setStatus("error")
      setStatusMessage("Failed to create PDF")
    }
  }, [images])

  const handleReset = useCallback(() => {
    setImages([])
    setStatus("idle")
    setStatusMessage("")
  }, [])

  const totalSize = images.reduce((sum, img) => sum + img.file.size, 0)

  return (
    <ToolLayout
      title="Images to PDF"
      description="Convert JPG, PNG, or other images into a single PDF document."
      icon={ImageIcon}
      color="tool-images"
    >
      <ProcessingOverlay status={status} message={statusMessage} onReset={handleReset} />

      <div className="space-y-6">
        <FileDropzone
          accept="image/*"
          multiple
          maxFiles={50}
          onFilesSelected={handleFilesSelected}
          selectedFiles={[]}
        />

        {images.length > 0 && (
          <div className="space-y-4 animate-slide-up">
            <div className="flex items-center justify-between">
              <p className="font-medium">
                {images.length} image{images.length > 1 ? "s" : ""} • {formatFileSize(totalSize)}
              </p>
              <Button variant="ghost" size="sm" onClick={handleReset} className="text-muted-foreground">
                Clear all
              </Button>
            </div>

            {/* Images grid */}
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3">
              {images.map((image, index) => (
                <div
                  key={image.id}
                  draggable
                  onDragStart={() => handleDragStart(index)}
                  onDragOver={(e) => handleDragOver(e, index)}
                  onDragEnd={handleDragEnd}
                  className={`
                    relative group rounded-xl border-2 border-border/50 bg-card overflow-hidden
                    cursor-grab active:cursor-grabbing transition-all
                    ${draggedIndex === index ? "opacity-50 scale-95" : "hover:border-border hover:shadow-md"}
                  `}
                >
                  <div className="aspect-square relative">
                    <Image
                      src={image.preview || "/placeholder.svg"}
                      alt={image.file.name}
                      fill
                      className="object-cover"
                      sizes="(max-width: 640px) 33vw, (max-width: 768px) 25vw, 16vw"
                    />
                    {/* Overlay */}
                    <div className="absolute inset-0 bg-background/80 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1">
                      <GripVertical className="h-5 w-5 text-muted-foreground" />
                    </div>
                    {/* Delete button */}
                    <Button
                      variant="destructive"
                      size="icon"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleRemoveImage(image.id)
                      }}
                      className="absolute top-1.5 right-1.5 h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                    {/* Page number */}
                    <div className="absolute bottom-1.5 left-1.5 bg-background/90 rounded-md px-2 py-0.5 text-xs font-medium">
                      {index + 1}
                    </div>
                  </div>
                </div>
              ))}

              {/* Add more placeholder */}
              <label className="aspect-square rounded-xl border-2 border-dashed border-border hover:border-primary/50 cursor-pointer flex flex-col items-center justify-center gap-2 transition-colors bg-secondary/30">
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => {
                    const files = Array.from(e.target.files || [])
                    if (files.length > 0) handleFilesSelected(files)
                    e.target.value = ""
                  }}
                  className="hidden"
                />
                <ImageIcon className="h-6 w-6 text-muted-foreground" />
                <span className="text-xs text-muted-foreground">Add more</span>
              </label>
            </div>

            <p className="text-sm text-muted-foreground text-center">Drag images to reorder them in the PDF</p>

            <Button onClick={handleConvert} disabled={images.length === 0} size="lg" className="w-full gap-2">
              <Download className="h-4 w-4" />
              Create PDF & Download
            </Button>
          </div>
        )}
      </div>
    </ToolLayout>
  )
}
