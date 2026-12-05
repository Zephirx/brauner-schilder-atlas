import type { Metadata, Viewport } from "next";
import { Fraunces, Inter } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { JsonLd } from "@/components/JsonLd";
import { MotionProvider } from "@/components/Motion";
import { ConsentBanner } from "@/components/Consent";
import { THEME_SCRIPT } from "@/components/Theme";
import { SITE } from "@/lib/site";

const fraunces = Fraunces({ subsets: ["latin"], axes: ["opsz"], variable: "--font-fraunces", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name} – ${SITE.claim}`, template: `%s · ${SITE.name}` },
  description: SITE.description,
  applicationName: SITE.name,
  alternates: { canonical: "/" },
  openGraph: { type: "website", locale: "de_DE", siteName: SITE.name, url: "/" },
  twitter: { card: "summary_large_image" },
  formatDetection: { telephone: false },
  // Bestätigung der Website-Inhaberschaft für Google AdSense (lädt selbst keine Werbung)
  ...(SITE.adsenseClient ? { other: { "google-adsense-account": SITE.adsenseClient } } : {}),
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fbf7f0" },
    { media: "(prefers-color-scheme: dark)", color: "#15100b" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de" suppressHydrationWarning className={`${fraunces.variable} ${inter.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="min-h-dvh">
        <a href="#inhalt" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100] focus:rounded-full focus:bg-fg focus:px-4 focus:py-2 focus:text-bg">
          Zum Inhalt springen
        </a>
        <MotionProvider>
          <Header />
          <main id="inhalt">{children}</main>
          <Footer />
          <ConsentBanner />
        </MotionProvider>
        <JsonLd data={{ "@context": "https://schema.org", "@type": "WebSite", name: SITE.name, alternateName: ["Schilderatlas", "Brauner-Schilder-Atlas"], url: SITE.url, inLanguage: "de-DE" }} />
      </body>
    </html>
  );
}
