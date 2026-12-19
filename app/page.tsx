"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { analyzeFile, saveDiagram } from "@/lib/face";
import HeroPhone from "./HeroPhone";

type Phase = "idle" | "detecting" | "analyzing";

export default function Home() {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [adult, setAdult] = useState(false);
  const [consent, setConsent] = useState(false);
  const [over, setOver] = useState(false);
  const [phase, setPhase] = useState<Phase>("idle");
  const [error, setError] = useState<string | null>(null);

  function pick(f: File | undefined) {
    if (!f) return;
    if (!f.type.startsWith("image/")) return setError("Choisis une image (JPG, PNG).");
    setError(null);
    setFile(f);
    setPreview(URL.createObjectURL(f));
  }

  async function run() {
    if (!file || !adult || !consent) return;
    setError(null);
    try {
      setPhase("detecting");
      const face = await analyzeFile(file);
      setPhase("analyzing");
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: face.apiImage, metrics: face.metrics, adult, consent }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Erreur inconnue.");
      saveDiagram(data.id, face);
      router.push(`/report/${data.id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur inconnue.");
      setPhase("idle");
    }
  }

  const busy = phase !== "idle";
  const ready = !!file && adult && consent && !busy;

  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <span className="pill"><i />Analyse IA · 468 repères faciaux</span>
          <h1 className="display" style={{ marginTop: 22 }}>
            Connais ton vrai <em>niveau.</em>
          </h1>
          <p className="lead" style={{ marginTop: 22 }}>
            Une photo, 30 secondes. Score sur 10, ton tier, ta mâchoire, tes yeux, tes tiers du visage. Puis un plan
            précis pour monter d&apos;un cran.
          </p>
          <div className="hero-btns">
            <a className="btn light" href="#scan">Scanner mon visage <em>→</em></a>
            <a className="btn ghost" href="#comment">Comment ça marche</a>
          </div>
          <div className="stats">
            <div><b>15</b><span>critères notés sur 10</span></div>
            <div><b>30 s</b><span>pour ton résultat</span></div>
            <div><b>0</b><span>photo conservée</span></div>
          </div>
        </div>
        <HeroPhone />
      </section>

      <section className="scan-section" id="scan">
        <div>
          <span className="pill"><i />Étape 1</span>
          <h2 className="h2" style={{ marginTop: 18 }}>Lance ton scan.</h2>
          <p className="lead" style={{ marginTop: 14 }}>
            Photo de face, lumière naturelle, visage dégagé, sans filtre ni lunettes. L&apos;analyse des repères se fait
            sur ton téléphone et ta photo n&apos;est jamais conservée.
          </p>
        </div>

        <div className="card">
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
                <p style={{ marginTop: 16, fontSize: 15, color: "#fff", fontWeight: 600 }}>Dépose ou choisis une photo de face</p>
                <p className="muted small" style={{ marginTop: 6 }}>JPG ou PNG</p>
              </>
            )}
          </div>

          <label className="check">
            <input type="checkbox" checked={adult} onChange={(e) => setAdult(e.target.checked)} disabled={busy} />
            <span>J&apos;ai 18 ans ou plus et c&apos;est ma propre photo.</span>
          </label>
          <label className="check">
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} disabled={busy} />
            <span>
              J&apos;accepte que ma photo soit analysée par IA. Elle n&apos;est pas conservée.{" "}
              <a href="/confidentialite" target="_blank">En savoir plus</a>
            </span>
          </label>

          <button className="btn full" style={{ marginTop: 20 }} disabled={!ready} onClick={run}>
            {busy ? "Analyse en cours…" : "Lancer l'analyse"}
          </button>

          {busy && (
            <div className="status">
              <span className="spinner" />
              {phase === "detecting" ? "Détection des repères du visage…" : "Évaluation des proportions, 20 à 40 secondes…"}
            </div>
          )}
          {error && <p className="error">{error}</p>}
        </div>
      </section>

      <section className="steps" id="comment">
        <h2 className="h2" style={{ marginBottom: 22 }}>Comment ça marche</h2>
        <div className="grid g3">
          {[
            ["1", "Mesure", "468 repères du visage détectés directement sur ton appareil : symétrie, tiers, canthal tilt, écart des yeux, ratios."],
            ["2", "Score et tier", "Quinze catégories notées sur 10, de la mâchoire au potentiel photogénique, et ton tier. Des notes réalistes, pas gonflées."],
            ["3", "Plan pour monter", "Coupe, barbe, skincare, sourcils, posture, style et photo : des recommandations concrètes et atteignables."],
          ].map(([n, t, d]) => (
            <div key={n} className="card soft">
              <div className="step-n">{n}</div>
              <p className="cat-label" style={{ marginTop: 18, fontSize: 16 }}>{t}</p>
              <p className="cat-comment" style={{ marginTop: 8 }}>{d}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
