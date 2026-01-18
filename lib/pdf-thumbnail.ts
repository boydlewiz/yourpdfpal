import * as pdfjsLib from "pdfjs-dist"

// Configure the worker
if (typeof window !== "undefined") {
  pdfjsLib.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`
}

export async function generateThumbnail(arrayBuffer: ArrayBuffer, pageNumber: number, scale = 0.3): Promise<string> {
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise
  const page = await pdf.getPage(pageNumber)

  const viewport = page.getViewport({ scale })
  const canvas = document.createElement("canvas")
  const context = canvas.getContext("2d")!

  canvas.height = viewport.height
  canvas.width = viewport.width

  await page.render({
    canvasContext: context,
    viewport: viewport,
  }).promise

  return canvas.toDataURL("image/png")
}

export async function generateAllThumbnails(
  arrayBuffer: ArrayBuffer,
  scale = 0.3,
): Promise<{ pageNumber: number; thumbnail: string; width: number; height: number }[]> {
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise
  const thumbnails: { pageNumber: number; thumbnail: string; width: number; height: number }[] = []

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i)
    const viewport = page.getViewport({ scale })
    const canvas = document.createElement("canvas")
    const context = canvas.getContext("2d")!

    canvas.height = viewport.height
    canvas.width = viewport.width

    await page.render({
      canvasContext: context,
      viewport: viewport,
    }).promise

    thumbnails.push({
      pageNumber: i,
      thumbnail: canvas.toDataURL("image/png"),
      width: viewport.width,
      height: viewport.height,
    })
  }

  return thumbnails
}
