import type { Metadata, Viewport } from "next";
import { Unbounded, Manrope, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { site } from "@/content/site";
import { BASE } from "@/lib/base";
import SmoothScroll from "@/components/SmoothScroll";
import Header from "@/components/Header";

const display = Unbounded({ subsets: ["latin", "cyrillic"], weight: ["600", "700", "800"], variable: "--font-unbounded", display: "swap" });
const sans = Manrope({ subsets: ["latin", "cyrillic"], weight: ["400", "500", "600", "700"], variable: "--font-manrope", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin", "cyrillic"], weight: ["400", "600"], variable: "--font-jetbrains", display: "swap" });

const title = `${site.name} — сайти та вебзастосунки під ключ`;

export const metadata: Metadata = {
  metadataBase: new URL(site.url + BASE),
  title: { default: title, template: `%s — ${site.name}` },
  description: site.description,
  openGraph: { type: "website", locale: "uk_UA", url: "/", siteName: site.name, title, description: site.description, images: [{ url: "/og.png", width: 1200, height: 630, alt: title }] },
  twitter: { card: "summary_large_image", title, description: site.description, images: ["/og.png"] },
  icons: { icon: "/icon.svg" },
};

export const viewport: Viewport = { themeColor: "#070c1f", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uk" className={`${display.variable} ${sans.variable} ${mono.variable}`}>
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 btn btn-pri">
          До змісту
        </a>
        <SmoothScroll />
        <Header />
        <main id="main">{children}</main>
        <footer className="border-t border-line">
          <div className="wrap flex flex-wrap justify-between gap-3 py-6 label">
            <span>© 2026 {site.name}</span>
            <a href="https://github.com/ditalik54/ditalik54.github.io" className="hover:text-ink">Код цього сайту</a>
          </div>
        </footer>
      </body>
    </html>
  );
}
