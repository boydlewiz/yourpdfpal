import {
  Combine,
  Scissors,
  ArrowUpDown,
  RotateCw,
  Trash2,
  ImageIcon,
  FileDown,
  FileType,
  Droplets,
  Lock,
  Shield,
  Zap,
  Globe,
  Sparkles,
} from "lucide-react"
import { ToolCard } from "./tool-card"

const organizeTools = [
  {
    title: "Merge PDF",
    description: "Combine multiple PDFs into one document",
    icon: Combine,
    href: "/tools/merge",
    color: "tool-merge",
  },
  {
    title: "Split PDF",
    description: "Extract pages or split into multiple files",
    icon: Scissors,
    href: "/tools/split",
    color: "tool-split",
  },
  {
    title: "Reorder Pages",
    description: "Rearrange pages with drag and drop",
    icon: ArrowUpDown,
    href: "/tools/reorder",
    color: "tool-reorder",
  },
  {
    title: "Rotate Pages",
    description: "Fix page orientation issues",
    icon: RotateCw,
    href: "/tools/rotate",
    color: "tool-rotate",
  },
  {
    title: "Delete Pages",
    description: "Remove unwanted pages from PDFs",
    icon: Trash2,
    href: "/tools/delete",
    color: "tool-delete",
  },
]

const convertTools = [
  {
    title: "PDF to Image",
    description: "Convert PDF pages to PNG or JPEG",
    icon: ImageIcon,
    href: "/tools/pdf-to-image",
    color: "tool-convert",
  },
  {
    title: "Images to PDF",
    description: "Convert images into a PDF document",
    icon: ImageIcon,
    href: "/tools/images-to-pdf",
    color: "tool-images",
  },
  {
    title: "PDF to Word",
    description: "Convert PDF to editable Word format",
    icon: FileType,
    href: "/tools/pdf-to-word",
    color: "tool-convert",
    badge: "Coming Soon",
  },
]

const optimizeTools = [
  {
    title: "Compress PDF",
    description: "Reduce file size while keeping quality",
    icon: FileDown,
    href: "/tools/compress",
    color: "tool-compress",
  },
  {
    title: "Add Watermark",
    description: "Add text watermark to all pages",
    icon: Droplets,
    href: "/tools/watermark",
    color: "tool-watermark",
  },
  {
    title: "Protect PDF",
    description: "Add password protection to PDF",
    icon: Lock,
    href: "/tools/protect",
    color: "tool-protect",
    badge: "Coming Soon",
  },
]

const features = [
  {
    icon: Shield,
    title: "100% Private",
    description: "Files never leave your device",
  },
  {
    icon: Zap,
    title: "Lightning Fast",
    description: "Process instantly in browser",
  },
  {
    icon: Globe,
    title: "Works Offline",
    description: "No internet required",
  },
]

export function ToolsGrid() {
  return (
    <section className="relative py-20 md:py-32 overflow-hidden">
      {/* Animated background gradients */}
      <div className="absolute inset-0 hero-gradient pointer-events-none" />
      <div className="absolute top-1/4 -left-32 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-float pointer-events-none" />
      <div
        className="absolute bottom-1/4 -right-32 w-96 h-96 bg-tool-images/10 rounded-full blur-3xl animate-float pointer-events-none"
        style={{ animationDelay: "-3s" }}
      />

      <div className="container relative mx-auto px-4 lg:px-8">
        {/* Hero section */}
        <div className="text-center mb-20 max-w-4xl mx-auto animate-slide-up">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-8">
            <Sparkles className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium text-primary">Free, Fast & Private PDF Tools</span>
          </div>

          <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight mb-8 text-balance leading-[1.1]">
            Every PDF Tool You Need, <span className="gradient-text">Right in Your Browser</span>
          </h1>

          <p className="text-xl md:text-2xl text-muted-foreground mb-10 text-balance max-w-2xl mx-auto leading-relaxed">
            Edit, merge, split, convert, and optimize PDFs with complete privacy. No uploads, no accounts, no limits.
          </p>

          {/* Feature pills */}
          <div className="flex flex-wrap items-center justify-center gap-4">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="group flex items-center gap-3 px-5 py-3 rounded-2xl glass border border-border/50 hover:border-primary/30 transition-all duration-300 hover:shadow-lg hover:shadow-primary/5"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary group-hover:scale-110 transition-transform duration-300">
                  <feature.icon className="h-5 w-5" />
                </div>
                <div className="text-left">
                  <p className="text-sm font-semibold">{feature.title}</p>
                  <p className="text-xs text-muted-foreground">{feature.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Tools sections */}
        <div id="tools" className="space-y-20">
          {/* Organize PDF section */}
          <div className="animate-slide-up" style={{ animationDelay: "0.1s" }}>
            <div className="mb-8">
              <div className="flex items-center gap-3 mb-3">
                <div className="h-1 w-8 rounded-full bg-gradient-to-r from-tool-merge to-tool-split" />
                <span className="text-sm font-semibold text-primary uppercase tracking-wider">Organize</span>
              </div>
              <h2 className="text-3xl md:text-4xl font-bold mb-3">Organize PDF</h2>
              <p className="text-lg text-muted-foreground">
                Merge, split, reorder, rotate, and delete pages from your PDFs
              </p>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
              {organizeTools.map((tool, i) => (
                <div key={tool.title} className="animate-scale-in" style={{ animationDelay: `${i * 0.05}s` }}>
                  <ToolCard {...tool} />
                </div>
              ))}
            </div>
          </div>

          {/* Convert PDF section */}
          <div className="animate-slide-up" style={{ animationDelay: "0.2s" }}>
            <div className="mb-8">
              <div className="flex items-center gap-3 mb-3">
                <div className="h-1 w-8 rounded-full bg-gradient-to-r from-tool-convert to-tool-images" />
                <span className="text-sm font-semibold text-primary uppercase tracking-wider">Convert</span>
              </div>
              <h2 className="text-3xl md:text-4xl font-bold mb-3">Convert PDF</h2>
              <p className="text-lg text-muted-foreground">Transform PDFs to and from various formats</p>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {convertTools.map((tool, i) => (
                <div key={tool.title} className="animate-scale-in" style={{ animationDelay: `${i * 0.05}s` }}>
                  <ToolCard {...tool} />
                </div>
              ))}
            </div>
          </div>

          {/* Optimize & Secure section */}
          <div className="animate-slide-up" style={{ animationDelay: "0.3s" }}>
            <div className="mb-8">
              <div className="flex items-center gap-3 mb-3">
                <div className="h-1 w-8 rounded-full bg-gradient-to-r from-tool-compress to-tool-protect" />
                <span className="text-sm font-semibold text-primary uppercase tracking-wider">Optimize</span>
              </div>
              <h2 className="text-3xl md:text-4xl font-bold mb-3">Optimize & Secure</h2>
              <p className="text-lg text-muted-foreground">Compress, watermark, and protect your PDF documents</p>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {optimizeTools.map((tool, i) => (
                <div key={tool.title} className="animate-scale-in" style={{ animationDelay: `${i * 0.05}s` }}>
                  <ToolCard {...tool} />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Privacy section - Premium glass card */}
        <div className="mt-28 animate-slide-up" style={{ animationDelay: "0.4s" }}>
          <div className="relative max-w-4xl mx-auto p-10 md:p-14 rounded-3xl glass border border-border/50 overflow-hidden">
            {/* Background glow */}
            <div className="absolute -top-24 -right-24 w-64 h-64 bg-primary/20 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-tool-merge/20 rounded-full blur-3xl pointer-events-none" />

            <div className="relative text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-primary/10 text-primary mx-auto mb-6 animate-pulse-glow">
                <Shield className="h-10 w-10" />
              </div>
              <h2 className="text-3xl md:text-4xl font-bold mb-4">Your Privacy is Our Priority</h2>
              <p className="text-lg text-muted-foreground mb-10 max-w-2xl mx-auto">
                Unlike other PDF tools, PDFPal processes everything locally in your browser. Your files are never
                uploaded to any server. Your sensitive documents remain completely private and secure.
              </p>
              <div className="grid grid-cols-3 gap-6 max-w-md mx-auto">
                <div className="text-center p-4 rounded-2xl bg-secondary/50">
                  <p className="text-4xl font-bold gradient-text mb-1">0</p>
                  <p className="text-sm text-muted-foreground">Files Uploaded</p>
                </div>
                <div className="text-center p-4 rounded-2xl bg-secondary/50">
                  <p className="text-4xl font-bold gradient-text mb-1">100%</p>
                  <p className="text-sm text-muted-foreground">Client-Side</p>
                </div>
                <div className="text-center p-4 rounded-2xl bg-secondary/50">
                  <p className="text-4xl font-bold gradient-text mb-1">Free</p>
                  <p className="text-sm text-muted-foreground">Forever</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
