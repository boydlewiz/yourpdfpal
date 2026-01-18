"use client"

import type React from "react"
import { useCallback, useState } from "react"
import { Upload, FileText, X, AlertCircle, Plus, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { formatFileSize } from "@/lib/pdf-utils"

interface FileDropzoneProps {
  accept?: string
  multiple?: boolean
  maxFiles?: number
  maxSize?: number
  onFilesSelected: (files: File[]) => void
  selectedFiles?: File[]
  onRemoveFile?: (index: number) => void
  compact?: boolean
}

export function FileDropzone({
  accept = ".pdf",
  multiple = false,
  maxFiles = 10,
  maxSize = 100 * 1024 * 1024,
  onFilesSelected,
  selectedFiles = [],
  onRemoveFile,
  compact = false,
}: FileDropzoneProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
  }, [])

  const handleDragIn = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(true)
  }, [])

  const handleDragOut = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
  }, [])

  const validateFiles = useCallback(
    (files: File[]): File[] => {
      setError(null)
      const validFiles: File[] = []

      for (const file of files) {
        if (accept === ".pdf" && file.type !== "application/pdf") {
          setError("Please select PDF files only")
          continue
        }
        if (accept.includes("image") && !file.type.startsWith("image/")) {
          setError("Please select image files only")
          continue
        }
        if (file.size > maxSize) {
          setError(`File size must be less than ${formatFileSize(maxSize)}`)
          continue
        }
        validFiles.push(file)
      }

      if (!multiple && validFiles.length > 1) {
        return [validFiles[0]]
      }

      if (validFiles.length > maxFiles) {
        setError(`Maximum ${maxFiles} files allowed`)
        return validFiles.slice(0, maxFiles)
      }

      return validFiles
    },
    [accept, maxFiles, maxSize, multiple],
  )

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      e.stopPropagation()
      setIsDragging(false)

      const files = Array.from(e.dataTransfer.files)
      const validFiles = validateFiles(files)
      if (validFiles.length > 0) {
        onFilesSelected(validFiles)
      }
    },
    [onFilesSelected, validateFiles],
  )

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(e.target.files || [])
      const validFiles = validateFiles(files)
      if (validFiles.length > 0) {
        onFilesSelected(validFiles)
      }
      e.target.value = ""
    },
    [onFilesSelected, validateFiles],
  )

  if (compact) {
    return (
      <div className="w-full">
        <div
          onDragEnter={handleDragIn}
          onDragLeave={handleDragOut}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          className={`
            relative flex items-center justify-center gap-3
            rounded-2xl border-2 border-dashed p-5
            transition-all duration-300 cursor-pointer
            ${isDragging ? "border-primary bg-primary/5 scale-[1.02]" : "border-border/50 hover:border-primary/50 hover:bg-secondary/30"}
          `}
        >
          <input
            type="file"
            accept={accept}
            multiple={multiple}
            onChange={handleFileInput}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
          <Plus className="h-5 w-5 text-primary" />
          <span className="text-sm font-medium text-muted-foreground">Add more files</span>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full space-y-4">
      <div
        onDragEnter={handleDragIn}
        onDragLeave={handleDragOut}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        className={`
          relative flex flex-col items-center justify-center
          rounded-3xl border-2 border-dashed p-12 md:p-20
          transition-all duration-500 cursor-pointer overflow-hidden
          ${
            isDragging
              ? "border-primary bg-primary/5 scale-[1.02] shadow-2xl shadow-primary/10"
              : "border-border/50 hover:border-primary/40 hover:bg-secondary/20 hover:shadow-xl"
          }
        `}
      >
        {/* Background gradient effect */}
        <div className={`absolute inset-0 transition-opacity duration-500 ${isDragging ? "opacity-100" : "opacity-0"}`}>
          <div className="absolute top-0 left-1/4 w-64 h-64 bg-primary/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-64 h-64 bg-tool-images/10 rounded-full blur-3xl" />
        </div>

        <input
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={handleFileInput}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />

        <div
          className={`
          relative flex h-20 w-20 items-center justify-center rounded-3xl mb-6
          transition-all duration-500
          ${isDragging ? "bg-primary text-primary-foreground scale-110 shadow-xl shadow-primary/30" : "bg-primary/10 text-primary"}
        `}
        >
          <Upload className="h-10 w-10" />
          {isDragging && <div className="absolute inset-0 rounded-3xl animate-ping bg-primary/30" />}
        </div>

        <h3 className="relative text-xl font-semibold mb-3">
          {isDragging ? "Drop your files here!" : "Drag & drop files here"}
        </h3>
        <p className="relative text-muted-foreground mb-6">or click to browse from your computer</p>

        <div className="relative flex flex-wrap items-center justify-center gap-3">
          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/50 border border-border/50 text-sm">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            {accept === ".pdf" ? "PDF files" : "Images"}
          </span>
          <span className="px-4 py-2 rounded-full bg-secondary/50 border border-border/50 text-sm">
            Max {formatFileSize(maxSize)}
          </span>
          {multiple && (
            <span className="px-4 py-2 rounded-full bg-secondary/50 border border-border/50 text-sm">
              Up to {maxFiles} files
            </span>
          )}
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-3 text-destructive text-sm p-4 rounded-2xl bg-destructive/10 border border-destructive/20 animate-scale-in">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {selectedFiles.length > 0 && (
        <div className="space-y-3">
          {selectedFiles.map((file, index) => (
            <div
              key={`${file.name}-${index}`}
              className="flex items-center gap-4 p-4 rounded-2xl glass border border-border/50 animate-slide-up"
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 shrink-0">
                <FileText className="h-6 w-6 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{file.name}</p>
                <p className="text-sm text-muted-foreground">{formatFileSize(file.size)}</p>
              </div>
              {onRemoveFile && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-10 w-10 rounded-xl text-muted-foreground hover:text-destructive hover:bg-destructive/10 shrink-0 transition-colors"
                  onClick={() => onRemoveFile(index)}
                >
                  <X className="h-5 w-5" />
                </Button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
