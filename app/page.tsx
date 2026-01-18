import { Header } from "@/components/header"
import { ToolsGrid } from "@/components/tools-grid"
import { Footer } from "@/components/footer"

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className="flex-1">
        <ToolsGrid />
      </main>
      <Footer />
    </div>
  )
}
