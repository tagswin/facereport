import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { BRAND } from "@/lib/brand";
import { translate } from "@/lib/i18n";
import { getLang } from "@/lib/i18n-server";
import { LangProvider, LangSwitch } from "./LangProvider";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return { title: `${BRAND} · ${translate(lang, "meta.title")}`, description: translate(lang, "meta.desc") };
}

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#07080d" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = await getLang();
  const t = (k: Parameters<typeof translate>[1]) => translate(lang, k);
  return (
    <html lang={lang}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@600;700;800&family=Inter:wght@400;500;600&display=swap"
        />
      </head>
      <body>
        <LangProvider lang={lang}>
          <header className="top">
            <div className="wrap">
              <Link href="/" className="brand">
                <b>{BRAND.charAt(0)}</b>
                {BRAND}
              </Link>
              <div className="top-right">
                <LangSwitch />
                <nav className="nav">
                  <Link href="/#comment">{t("nav.how")}</Link>
                  <Link href="/#scan" className="cta"><span className="long">{t("nav.scan")}</span><span className="short">{t("nav.scanShort")}</span></Link>
                </nav>
              </div>
            </div>
          </header>
          <main className="wrap">{children}</main>
          <footer className="foot">
            <div className="wrap">
              <span>
                © {new Date().getFullYear()} {BRAND}. {t("foot.disclaimer")}
              </span>
              <span className="foot-links">
                <Link href="/mentions-legales">{t("foot.legal")}</Link>
                <Link href="/cgv">{t("foot.cgv")}</Link>
                <Link href="/confidentialite">{t("foot.privacy")}</Link>
              </span>
            </div>
          </footer>
        </LangProvider>
      </body>
    </html>
  );
}
