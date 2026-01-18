import Link from "next/link"
import Image from "next/image"
import { Lock, Zap, Shield, Github, Twitter, Heart } from "lucide-react"

const tools = [
  { name: "Merge PDF", href: "/tools/merge" },
  { name: "Split PDF", href: "/tools/split" },
  { name: "Compress PDF", href: "/tools/compress" },
  { name: "PDF to Word", href: "/tools/pdf-to-word" },
  { name: "PDF to Image", href: "/tools/pdf-to-image" },
  { name: "Rotate Pages", href: "/tools/rotate" },
]

const features = [
  { icon: Lock, text: "100% Private" },
  { icon: Zap, text: "Lightning Fast" },
  { icon: Shield, text: "No Account Required" },
]

export function Footer() {
  return (
    <footer className="relative border-t border-border/50 mt-auto overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-background via-secondary/30 to-secondary/50 pointer-events-none" />

      <div className="container relative mx-auto px-4 lg:px-8">
        {/* Main footer content */}
        <div className="py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="lg:col-span-2">
            <Link href="/" className="inline-block mb-6 group">
              <Image
                src="/images/blue-20minimalist-20email-20header.png"
                alt="PDFPal Logo"
                width={140}
                height={40}
                className="h-10 w-auto transition-all duration-300 group-hover:scale-105"
              />
            </Link>
            <p className="text-muted-foreground max-w-sm mb-8 leading-relaxed">
              Free, powerful PDF tools that work entirely in your browser. No file uploads, no accounts, no limits. Your
              privacy is guaranteed.
            </p>
            <div className="flex flex-wrap gap-3">
              {features.map((feature, i) => (
                <div
                  key={i}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-secondary/50 border border-border/50 text-sm"
                >
                  <feature.icon className="h-4 w-4 text-primary" />
                  <span className="text-muted-foreground">{feature.text}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Popular tools */}
          <div>
            <h4 className="font-semibold text-base mb-6">Popular Tools</h4>
            <ul className="space-y-3">
              {tools.map((tool) => (
                <li key={tool.name}>
                  <Link
                    href={tool.href}
                    className="text-muted-foreground hover:text-foreground transition-colors inline-flex items-center gap-2 group"
                  >
                    <span className="h-1 w-1 rounded-full bg-primary/50 group-hover:bg-primary transition-colors" />
                    {tool.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Connect */}
          <div>
            <h4 className="font-semibold text-base mb-6">Connect</h4>
            <div className="flex gap-3 mb-6">
              <a
                href="#"
                className="flex h-11 w-11 items-center justify-center rounded-xl bg-secondary/50 border border-border/50 text-muted-foreground hover:text-foreground hover:border-primary/30 hover:bg-primary/5 transition-all duration-300"
              >
                <Github className="h-5 w-5" />
              </a>
              <a
                href="#"
                className="flex h-11 w-11 items-center justify-center rounded-xl bg-secondary/50 border border-border/50 text-muted-foreground hover:text-foreground hover:border-primary/30 hover:bg-primary/5 transition-all duration-300"
              >
                <Twitter className="h-5 w-5" />
              </a>
            </div>
            <p className="text-sm text-muted-foreground">
              Built with <Heart className="inline h-3.5 w-3.5 text-primary mx-1" /> for everyone
            </p>
          </div>
        </div>

        <div className="py-6 border-t border-border/50 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} PDFPal. All processing happens locally in your browser.
          </p>
          <div className="flex items-center gap-6 text-sm text-muted-foreground">
            <Link href="#" className="hover:text-foreground transition-colors">
              Privacy
            </Link>
            <Link href="#" className="hover:text-foreground transition-colors">
              Terms
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
