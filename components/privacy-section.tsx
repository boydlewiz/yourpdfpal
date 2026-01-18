import { Shield, Server, Lock, Eye } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"

const features = [
  {
    icon: Server,
    title: "No Server Processing",
    description: "Your files are processed entirely in your browser. Nothing is ever uploaded to our servers.",
  },
  {
    icon: Lock,
    title: "End-to-End Secure",
    description: "All processing happens locally using secure, open-source libraries you can trust.",
  },
  {
    icon: Eye,
    title: "Zero Tracking",
    description: "We don't track, store, or have access to your documents. Your privacy is guaranteed.",
  },
]

export function PrivacySection() {
  return (
    <section id="privacy" className="py-16 md:py-24 bg-muted/50">
      <div className="container mx-auto px-4">
        <div className="mx-auto max-w-3xl text-center mb-12">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-sm text-primary">
            <Shield className="h-4 w-4" />
            Privacy by Design
          </div>
          <h2 className="mb-4 text-3xl font-bold tracking-tight">Your files never leave your device</h2>
          <p className="text-muted-foreground">
            Unlike other PDF tools, Docly processes everything locally. Your sensitive documents stay on your computer,
            always.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {features.map((feature) => (
            <Card key={feature.title} className="border-0 shadow-sm glass">
              <CardContent className="p-6 text-center">
                <div className="mb-4 mx-auto inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                  <feature.icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="mb-2 font-semibold">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
