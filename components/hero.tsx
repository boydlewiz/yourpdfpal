import { Shield, Zap, Wifi } from "lucide-react"

export function Hero() {
  return (
    <section className="relative overflow-hidden py-20 md:py-32">
      {/* Background decoration */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-1/4 left-1/4 h-72 w-72 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 h-96 w-96 rounded-full bg-accent/10 blur-3xl" />
      </div>

      <div className="container mx-auto px-4">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-sm text-primary">
            <Shield className="h-4 w-4" />
            100% Private & Secure
          </div>

          <h1 className="mb-6 text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl text-balance">
            Powerful PDF tools. <span className="text-primary">Right in your browser.</span>
          </h1>

          <p className="mb-10 text-lg text-muted-foreground md:text-xl text-pretty max-w-2xl mx-auto">
            Your files never leave your device. Edit, merge, split, and convert PDFs with complete privacy. No uploads.
            No accounts. Just fast, secure document tools.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary">
                <Shield className="h-4 w-4 text-primary" />
              </div>
              <span>Privacy-first</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary">
                <Zap className="h-4 w-4 text-primary" />
              </div>
              <span>Lightning fast</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary">
                <Wifi className="h-4 w-4 text-primary" />
              </div>
              <span>Works offline</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
