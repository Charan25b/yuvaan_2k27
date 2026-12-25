import type { Metadata } from "next";
import { Anton, Roboto_Mono, Permanent_Marker, Bangers, Barlow } from "next/font/google";
import "./globals.css";
import "./transitions.css";
import { Navbar } from "@/components/layout/Navbar";
import { SiteTrails } from "@/components/effects/SiteTrails";
import { Footer } from "@/components/layout/Footer";
import { ContentProvider } from "@/components/content/ContentProvider";
import { applyValues, PAGES } from "@/lib/content/edits";
import { PAGE_TEXT } from "@/lib/data/pageText";
import { introGate } from "@/lib/intro";
import { siteUrl } from "@/lib/siteUrl";
import { siteEdits } from "@/lib/server/content";

const bangers = Bangers({ weight: "400", subsets: ["latin"], variable: "--font-bangers", display: "swap" });
const barlow = Barlow({ weight: ["400", "500", "600", "700"], subsets: ["latin"], variable: "--font-barlow", display: "swap" });

const anton = Anton({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-anton",
  display: "swap",
});

const robotoMono = Roboto_Mono({
  preload: false,
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

const permanentMarker = Permanent_Marker({
  preload: false,
  weight: "400",
  subsets: ["latin"],
  variable: "--font-marker",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const { title, description } = applyValues(PAGE_TEXT.site, (await siteEdits())[PAGES]?.items.site);
  return {
    metadataBase: new URL(siteUrl),
    title,
    description,
    openGraph: { title, description, siteName: title, type: "website", locale: "en_IN" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const edits = await siteEdits();
  return (
    <html lang="en" suppressHydrationWarning className={`h-full antialiased ${anton.variable} ${robotoMono.variable} ${permanentMarker.variable} ${bangers.variable} ${barlow.variable}`}>
      <body className="min-h-full flex flex-col paper-grid">
        <script dangerouslySetInnerHTML={{ __html: introGate }} />
        <ContentProvider edits={edits}>
          <a className="skip-link" href="#main-content">Skip to content</a>
          <Navbar />
          <main id="main-content" tabIndex={-1} className="flex-1">{children}</main>
          <Footer />
          <SiteTrails />
        </ContentProvider>
      </body>
    </html>
  );
}
