"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { analyzeFile, saveDiagram, type FaceResult } from "@/lib/face";
import { startQuiz } from "@/lib/quiz";
import HeroPhone from "./HeroPhone";
import ScanOverlay from "./ScanOverlay";
import { useLang } from "./LangProvider";
import type { Key } from "@/lib/i18n";

type Phase = "idle" | "detecting" | "analyzing";

export default function Home() {
  const router = useRouter();
  const { lang, t } = useLang();
  const input = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [adult, setAdult] = useState(false);
  const [consent, setConsent] = useState(false);
  const [over, setOver] = useState(false);
  const [phase, setPhase] = useState<Phase>("idle");
  const [error, setError] = useState<string | null>(null);
  const [vip, setVip] = useState(false);

  // Retour du lien secret d'un influenceur (/vip/...) : on confirme que l'accès gratuit est actif.
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("vip") === "1") {
      setVip(true);
      window.history.replaceState(null, "", "/");
    }
  }, []);
  const [face, setFace] = useState<FaceResult | null>(null);

  function pick(f: File | undefined) {
    if (!f) return;
    if (!f.type.startsWith("image/")) return setError(t("home.notImage"));
    setError(null);
    setFile(f);
    setPreview(URL.createObjectURL(f));
  }

  async function run() {
    if (!file || !adult || !consent) return;
    setError(null);
    try {
      setFace(null);
      setPhase("detecting");
      const face = await analyzeFile(file);
      setFace(face);
      setPhase("analyzing");
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: face.apiImage, metrics: face.metrics, adult, consent, lang }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? t("err.unknown"));
      saveDiagram(data.id, face);
      startQuiz(data.id);
      router.push(`/report/${data.id}`);
    } catch (e) {
      setError(e instanceof Error ? t(e.message as Key) : t("err.unknown"));
      setPhase("idle");
    }
  }

  const busy = phase !== "idle";
  const ready = !!file && adult && consent && !busy;

  return (
    <>
      {vip && (
        <p className="card soft small" style={{ marginTop: 16, padding: "12px 16px" }}>
          {t("vip.active")}
        </p>
      )}
      <section className="hero">
        <div className="hero-copy">
          <span className="pill"><i />{t("home.pill")}</span>
          <h1 className="display" style={{ marginTop: 22 }}>
            {t("home.title1")} <em>{t("home.title2")}</em>
          </h1>
          <p className="lead" style={{ marginTop: 22 }}>
            {t("home.lead")}
          </p>
          <div className="hero-btns">
            <a className="btn light" href="#scan">{t("home.cta")} <em>→</em></a>
            <a className="btn ghost" href="#comment">{t("nav.how")}</a>
          </div>
          <div className="stats">
            <div><b>15</b><span>{t("home.stat1")}</span></div>
            <div><b>30 s</b><span>{t("home.stat2")}</span></div>
            <div><b>0</b><span>{t("home.stat3")}</span></div>
          </div>
        </div>
        <HeroPhone />
      </section>

      <section className="scan-section" id="scan">
        <div>
          <span className="pill"><i />{t("home.step")}</span>
          <h2 className="h2" style={{ marginTop: 18 }}>{t("home.scanTitle")}</h2>
          <p className="lead" style={{ marginTop: 14 }}>
            {t("home.scanLead")}
          </p>
        </div>

        <div className="card">
          {busy ? (
            <ScanOverlay preview={preview} face={face} phase={phase === "detecting" ? "detecting" : "analyzing"} />
          ) : (
            <div
              className={`drop ${over ? "over" : ""}`}
              onClick={() => !busy && input.current?.click()}
              onDragOver={(e) => { e.preventDefault(); setOver(true); }}
              onDragLeave={() => setOver(false)}
              onDrop={(e) => { e.preventDefault(); setOver(false); pick(e.dataTransfer.files[0]); }}
            >
              <input ref={input} type="file" accept="image/*" onChange={(e) => pick(e.target.files?.[0])} />
              {preview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={preview} alt="" />
              ) : (
                <>
                  <svg width="40" height="40" viewBox="0 0 38 38" fill="none" stroke="currentColor" strokeWidth="1.4">
                    <ellipse cx="19" cy="18" rx="10" ry="13" />
                    <path d="M19 5v26M9 14h20M11 23h16" strokeDasharray="2 2" />
                  </svg>
                  <p style={{ marginTop: 16, fontSize: 15, color: "#fff", fontWeight: 600 }}>{t("home.drop")}</p>
                  <p className="muted small" style={{ marginTop: 6 }}>{t("home.dropHint")}</p>
                </>
              )}
            </div>
          )}

          <label className="check">
            <input type="checkbox" checked={adult} onChange={(e) => setAdult(e.target.checked)} disabled={busy} />
            <span>{t("home.adult")}</span>
          </label>
          <label className="check">
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} disabled={busy} />
            <span>
              {t("home.consent")}{" "}
              <a href="/confidentialite" target="_blank">{t("home.more")}</a>
            </span>
          </label>

          <button className="btn full" style={{ marginTop: 20 }} disabled={!ready} onClick={run}>
            {busy ? t("home.running") : t("home.run")}
          </button>

          {error && <p className="error">{error}</p>}
        </div>
      </section>

      <section className="steps" id="comment">
        <h2 className="h2" style={{ marginBottom: 22 }}>{t("home.howTitle")}</h2>
        <div className="grid g3">
          {([
            ["1", t("home.s1t"), t("home.s1d")],
            ["2", t("home.s2t"), t("home.s2d")],
            ["3", t("home.s3t"), t("home.s3d")],
          ] as const).map(([n, title, d]) => (
            <div key={n} className="card soft">
              <div className="step-n">{n}</div>
              <p className="cat-label" style={{ marginTop: 18, fontSize: 16 }}>{title}</p>
              <p className="cat-comment" style={{ marginTop: 8 }}>{d}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
