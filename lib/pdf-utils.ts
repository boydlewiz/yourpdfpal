import { PDFDocument, degrees } from "pdf-lib"

export interface PDFFileInfo {
  name: string
  size: number
  pageCount: number
  file: File
  arrayBuffer: ArrayBuffer
}

export async function loadPDFFile(file: File): Promise<PDFFileInfo> {
  const arrayBuffer = await file.arrayBuffer()
  const pdfDoc = await PDFDocument.load(arrayBuffer)

  return {
    name: file.name,
    size: file.size,
    pageCount: pdfDoc.getPageCount(),
    file,
    arrayBuffer,
  }
}

export async function mergePDFs(files: PDFFileInfo[]): Promise<Uint8Array> {
  const mergedPdf = await PDFDocument.create()

  for (const fileInfo of files) {
    const pdfDoc = await PDFDocument.load(fileInfo.arrayBuffer)
    const copiedPages = await mergedPdf.copyPages(pdfDoc, pdfDoc.getPageIndices())
    copiedPages.forEach((page) => mergedPdf.addPage(page))
  }

  return mergedPdf.save()
}

export async function splitPDF(fileInfo: PDFFileInfo, ranges: { start: number; end: number }[]): Promise<Uint8Array[]> {
  const results: Uint8Array[] = []

  for (const range of ranges) {
    const pdfDoc = await PDFDocument.load(fileInfo.arrayBuffer)
    const newPdf = await PDFDocument.create()

    const pageIndices = []
    for (let i = range.start - 1; i < range.end; i++) {
      if (i >= 0 && i < pdfDoc.getPageCount()) {
        pageIndices.push(i)
      }
    }

    const copiedPages = await newPdf.copyPages(pdfDoc, pageIndices)
    copiedPages.forEach((page) => newPdf.addPage(page))

    results.push(await newPdf.save())
  }

  return results
}

export async function extractPages(fileInfo: PDFFileInfo, pageNumbers: number[]): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.load(fileInfo.arrayBuffer)
  const newPdf = await PDFDocument.create()

  const indices = pageNumbers.map((p) => p - 1).filter((i) => i >= 0 && i < pdfDoc.getPageCount())

  const copiedPages = await newPdf.copyPages(pdfDoc, indices)
  copiedPages.forEach((page) => newPdf.addPage(page))

  return newPdf.save()
}

export async function reorderPages(fileInfo: PDFFileInfo, newOrder: number[]): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.load(fileInfo.arrayBuffer)
  const newPdf = await PDFDocument.create()

  const indices = newOrder.map((p) => p - 1).filter((i) => i >= 0 && i < pdfDoc.getPageCount())

  const copiedPages = await newPdf.copyPages(pdfDoc, indices)
  copiedPages.forEach((page) => newPdf.addPage(page))

  return newPdf.save()
}

export async function rotatePages(
  fileInfo: PDFFileInfo,
  rotations: { pageIndex: number; rotation: number }[],
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.load(fileInfo.arrayBuffer)

  for (const { pageIndex, rotation } of rotations) {
    if (pageIndex >= 0 && pageIndex < pdfDoc.getPageCount()) {
      const page = pdfDoc.getPage(pageIndex)
      const currentRotation = page.getRotation().angle
      page.setRotation(degrees(currentRotation + rotation))
    }
  }

  return pdfDoc.save()
}

export async function deletePages(fileInfo: PDFFileInfo, pagesToDelete: number[]): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.load(fileInfo.arrayBuffer)
  const newPdf = await PDFDocument.create()

  const deleteSet = new Set(pagesToDelete.map((p) => p - 1))
  const keepIndices = pdfDoc.getPageIndices().filter((i) => !deleteSet.has(i))

  const copiedPages = await newPdf.copyPages(pdfDoc, keepIndices)
  copiedPages.forEach((page) => newPdf.addPage(page))

  return newPdf.save()
}

export async function imagesToPDF(images: { dataUrl: string; width: number; height: number }[]): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create()

  for (const img of images) {
    const isJpg = img.dataUrl.startsWith("data:image/jpeg")
    const base64Data = img.dataUrl.split(",")[1]
    const imageBytes = Uint8Array.from(atob(base64Data), (c) => c.charCodeAt(0))

    const image = isJpg ? await pdfDoc.embedJpg(imageBytes) : await pdfDoc.embedPng(imageBytes)

    const page = pdfDoc.addPage([img.width, img.height])
    page.drawImage(image, {
      x: 0,
      y: 0,
      width: img.width,
      height: img.height,
    })
  }

  return pdfDoc.save()
}

export async function compressPDF(fileInfo: PDFFileInfo): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.load(fileInfo.arrayBuffer)

  // Save with compression options
  return pdfDoc.save({
    useObjectStreams: true,
    addDefaultPage: false,
  })
}

export async function addWatermark(
  fileInfo: PDFFileInfo,
  watermarkText: string,
  options: {
    opacity?: number
    fontSize?: number
    rotation?: number
  } = {},
): Promise<Uint8Array> {
  const { opacity = 0.3, fontSize = 50, rotation = -45 } = options
  const pdfDoc = await PDFDocument.load(fileInfo.arrayBuffer)
  const pages = pdfDoc.getPages()

  for (const page of pages) {
    const { width, height } = page.getSize()

    page.drawText(watermarkText, {
      x: width / 2 - (watermarkText.length * fontSize) / 4,
      y: height / 2,
      size: fontSize,
      opacity: opacity,
      rotate: degrees(rotation),
    })
  }

  return pdfDoc.save()
}

export async function extractTextFromPDF(fileInfo: PDFFileInfo): Promise<string> {
  // This is a simplified extraction - for better results, use pdf.js
  const pdfDoc = await PDFDocument.load(fileInfo.arrayBuffer)
  const pages = pdfDoc.getPages()

  // pdf-lib doesn't have built-in text extraction, so we return page info
  let text = `PDF Document: ${fileInfo.name}\n`
  text += `Total Pages: ${pages.length}\n\n`

  pages.forEach((page, i) => {
    const { width, height } = page.getSize()
    text += `Page ${i + 1}: ${Math.round(width)} x ${Math.round(height)} pt\n`
  })

  return text
}

export function downloadPDF(data: Uint8Array, filename: string) {
  const blob = new Blob([data], { type: "application/pdf" })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

export async function downloadImagesAsZip(images: { dataUrl: string; name: string }[]) {
  // For simplicity, download individually - in production you'd use JSZip
  images.forEach((img, i) => {
    const link = document.createElement("a")
    link.href = img.dataUrl
    link.download = img.name
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  })
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 Bytes"
  const k = 1024
  const sizes = ["Bytes", "KB", "MB", "GB"]
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return Number.parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i]
}
