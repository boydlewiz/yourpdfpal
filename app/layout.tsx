import type React from "react"
import type { Metadata, Viewport } from "next"
import { Inter, Geist_Mono } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import { ThemeProvider } from "@/components/theme-provider"
import "./globals.css"

const inter = Inter({ subsets: ["latin"] })
const _geistMono = Geist_Mono({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "PDFPal - Free PDF Tools That Work in Your Browser",
  description:
    "Free, private PDF tools that work entirely in your browser. Merge, split, compress, rotate, convert PDFs and more without uploading files. 100% private and secure.",
  keywords: [
    "PDF",
    "merge PDF",
    "split PDF",
    "compress PDF",
    "rotate PDF",
    "PDF to Word",
    "PDF to image",
    "privacy",
    "browser tools",
    "free PDF tools",
    "PDFPal",
  ],
  generator: "v0.app",
  openGraph: {
    title: "PDFPal - Free PDF Tools That Work in Your Browser",
    description: "Merge, split, compress, rotate, and convert PDFs with complete privacy. No uploads, no accounts.",
    type: "website",
  },
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fafafa" },
    { media: "(prefers-color-scheme: dark)", color: "#171717" },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`font-sans antialiased`}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          {children}
        </ThemeProvider>
        {/* PopAds Script Integration */}
        <script
          type="text/javascript"
          data-cfasync="false"
          dangerouslySetInnerHTML={{
            __html: `/*<![CDATA[/* */
            (function(){var d=window,l="ab4e8d66390f6a5e1b1c6f192533f319",q=[["siteId",761-80+140+5268939],["minBid",0],["popundersPerIP","0"],["delayBetween",0],["default",false],["defaultPerDay",0],["topmostLayer","auto"]],s=["d3d3LmFudGlhZGJsb2Nrc3lzdGVtcy5jb20vd2pzbWVkaWF0YWdzLm1pbi5jc3M=","ZDNjb2Q4MHRobjdxbmQuY2xvdWRmcm9udC5uZXQvY2ovdnR5cGVkLm1pbi5qcw=="],i=-1,o,n,h=function(){clearTimeout(n);i++;if(s[i]&&!(1794680112000<(new Date).getTime()&&1<i)){o=d.document.createElement("script");o.type="text/javascript";o.async=!0;var t=d.document.getElementsByTagName("script")[0];o.src="https://"+atob(s[i]);o.crossOrigin="anonymous";o.onerror=h;o.onload=function(){clearTimeout(n);d[l.slice(0,16)+l.slice(0,16)]||h()};n=setTimeout(h,5E3);t.parentNode.insertBefore(o,t)}};if(!d[l]){try{Object.freeze(d[l]=q)}catch(e){}h()}})();
            /*]]>/* */`
          }}
        />
        <Analytics />
      </body>
    </html>
  )
}
