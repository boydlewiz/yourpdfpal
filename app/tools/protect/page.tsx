"use client"

import { useState, useCallback } from "react"
import { Download, FileText, Lock, Eye, EyeOff } from "lucide-react"
import Image from "next/image"
import { ToolLayout } from "@/components/tool-layout"
import { FileDropzone } from "@/components/file-dropzone"
import { ProcessingOverlay } from "@/components/processing-overlay"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { renderPDFThumbnails, type PageThumbnail } from "@/lib/pdf-renderer"
import { loadPDFFile, formatFileSize, type PDFFileInfo } from "@/lib/pdf-utils"

export default function ProtectPDFPage() {
  const [file, setFile] = useState<PDFFileInfo | null>(null)
  const [thumbnails, setThumbnails] = useState<PageThumbnail[]>([])
  const [isLoadingThumbnails, setIsLoadingThumbnails] = useState(false)
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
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

  const handleProtect = useCallback(async () => {
    if (!file || !password) return

    if (password !== confirmPassword) {
      setStatus("error")
      setStatusMessage("Passwords do not match")
      return
    }

    if (password.length < 4) {
      setStatus("error")
      setStatusMessage("Password must be at least 4 characters")
      return
    }

    setStatus("processing")
    setStatusMessage("Note: Browser-based PDF protection is limited. For full encryption, use desktop software.")

    // Simulate processing - in production you'd use a proper PDF encryption library
    setTimeout(() => {
      setStatus("error")
      setStatusMessage(
        "PDF password protection requires server-side processing for security. This feature is coming soon!",
      )
    }, 1500)
  }, [file, password, confirmPassword])

  const handleReset = useCallback(() => {
    setFile(null)
    setThumbnails([])
    setPassword("")
    setConfirmPassword("")
    setStatus("idle")
    setStatusMessage("")
  }, [])

  const passwordsMatch = password === confirmPassword && password.length >= 4

  return (
    <ToolLayout
      title="Protect PDF"
      description="Add password protection to your PDF document."
      icon={Lock}
      color="tool-protect"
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
                      <div className="absolute inset-0 flex items-center justify-center bg-background/60">
                        <Lock className="h-8 w-8 text-muted-foreground" />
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

            {/* Password inputs */}
            <div className="space-y-4 p-4 rounded-xl bg-secondary/30 border border-border/50">
              <div className="space-y-2">
                <Label>Password</Label>
                <div className="relative">
                  <Input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password..."
                    className="h-11 pr-10"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Confirm Password</Label>
                <Input
                  type={showPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm password..."
                  className="h-11"
                />
              </div>

              {password && confirmPassword && !passwordsMatch && (
                <p className="text-sm text-destructive">Passwords must match and be at least 4 characters</p>
              )}
            </div>

            <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20">
              <p className="text-sm text-amber-700 dark:text-amber-300">
                Note: Full PDF encryption requires server-side processing. This feature demonstrates the UI but actual
                encryption is coming soon.
              </p>
            </div>

            <Button onClick={handleProtect} disabled={!passwordsMatch} size="lg" className="w-full gap-2">
              <Download className="h-4 w-4" />
              Protect & Download
            </Button>
          </div>
        )}
      </div>
    </ToolLayout>
  )
}
