"use client";

import { createContext, useContext } from "react";
import { useRouter } from "next/navigation";
import { LANG_COOKIE, translate, type Key, type Lang } from "@/lib/i18n";

const Ctx = createContext<Lang>("fr");

export function LangProvider({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  return <Ctx.Provider value={lang}>{children}</Ctx.Provider>;
}

export function useLang() {
  const lang = useContext(Ctx);
  const t = (key: Key, vars?: Record<string, string>) => translate(lang, key, vars);
  return { lang, t };
}

// Bouton FR / EN : enregistre le choix pour un an et recharge la page dans la langue choisie.
export function LangSwitch() {
  const { lang } = useLang();
  const router = useRouter();
  function pick(l: Lang) {
    if (l === lang) return;
    document.cookie = `${LANG_COOKIE}=${l}; path=/; max-age=31536000; samesite=lax`;
    router.refresh();
  }
  return (
    <div className="lang" role="group" aria-label="Langue / Language">
      {(["fr", "en"] as Lang[]).map((l) => (
        <button key={l} type="button" className={l === lang ? "on" : ""} aria-pressed={l === lang} onClick={() => pick(l)}>
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
