import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { BRAND } from "@/lib/brand";
import "./globals.css";

export const metadata: Metadata = {
  title: `${BRAND} · Analyse esthétique du visage`,
  description: "Un rapport esthétique du visage, mesuré et honnête, avec un plan d'amélioration concret.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#ffffff" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:wght@400;500&display=swap"
        />
      </head>
      <body>
        <header className="top">
          <div className="wrap">
            <Link href="/" className="brand">
              {BRAND}
              <sup>FACE REPORT</sup>
            </Link>
            <span className="eyebrow">Édition 01</span>
          </div>
        </header>
        <main className="wrap">{children}</main>
        <footer className="foot">
          <div className="wrap">
            <span>
              © {new Date().getFullYear()} {BRAND}. Évaluation indicative générée par IA, sans valeur médicale. Réservé aux 18 ans et plus.
            </span>
            <span className="foot-links">
              <Link href="/mentions-legales">Mentions légales</Link>
              <Link href="/cgv">CGV</Link>
              <Link href="/confidentialite">Confidentialité</Link>
            </span>
          </div>
        </footer>
      </body>
    </html>
  );
}
