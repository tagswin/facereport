"use client";

import { useEffect, useState } from "react";
import { FACE_OVAL, type FaceResult } from "@/lib/face";
import { useLang } from "./LangProvider";

type Phase = "detecting" | "analyzing";

// Animation affichée pendant l'analyse : la photo est « scannée », puis les repères détectés
// se dessinent et les vraies mesures apparaissent pendant que l'IA rédige le rapport.
export default function ScanOverlay({ preview, face, phase }: { preview: string | null; face: FaceResult | null; phase: Phase }) {
  const { lang, t } = useLang();
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const start = Date.now();
    const timer = setInterval(() => setElapsed((Date.now() - start) / 1000), 200);
    return () => clearInterval(timer);
  }, []);

  // Progression estimée (l'analyse prend 20 à 40 s) : avance vite puis ralentit, sans jamais atteindre 100 %.
  const pct = phase === "detecting" ? Math.min(12, elapsed * 6) : Math.min(95, 12 + 83 * (1 - Math.exp(-elapsed / 16)));
  const steps = [t("scan.s1"), t("scan.s2"), t("scan.s3"), t("scan.s4")];
  const active = phase === "detecting" ? 0 : pct < 40 ? 1 : pct < 75 ? 2 : 3;

  const num = (v: number, d: number) => (lang === "fr" ? v.toFixed(d).replace(".", ",") : v.toFixed(d));
  const m = face?.metrics;
  const readouts = m
    ? [
        [t("m.sym"), `${m.symmetryPct.toFixed(0)}%`],
        [t("m.tilt"), `${m.canthalTiltDeg > 0 ? "+" : ""}${num(m.canthalTiltDeg, 1)}°`],
        [t("scan.thirds"), m.thirds.map((x) => x.toFixed(0)).join(" / ")],
      ]
    : [];

  const P = (i: number) => (face ? { x: face.points[i].x * 100, y: face.points[i].y * 100 } : { x: 0, y: 0 });

  return (
    <div className="scanner">
      <div className="scanner-view">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {(face?.diagramImage ?? preview) && <img src={face?.diagramImage ?? preview!} alt="" className={face ? "crop" : ""} />}
        <div className="scanner-grid" />
        {face && (
          <svg viewBox="0 0 100 100" preserveAspectRatio="none">
            <polygon className="draw" points={FACE_OVAL.map((i) => `${P(i).x},${P(i).y}`).join(" ")} />
            <line className="draw d2" x1={P(10).x} y1={P(10).y - 4} x2={P(152).x} y2={P(152).y + 3} strokeDasharray="1.5 1.5" />
            {[10, 9, 2, 152].map((i, k) => (
              <line key={i} className="draw d3" x1={P(234).x - 4} y1={P(i).y} x2={P(454).x + 4} y2={P(i).y} style={{ animationDelay: `${0.6 + k * 0.15}s` }} />
            ))}
            <line className="draw d2" x1={P(33).x} y1={P(33).y} x2={P(263).x} y2={P(263).y} />
            {Object.keys(face.points).map((k, n) => (
              <circle key={k} className="dot" cx={P(+k).x} cy={P(+k).y} r="0.7" style={{ animationDelay: `${(n % 40) * 0.03}s` }} />
            ))}
          </svg>
        )}
        <div className="scanner-line" />
        <i className="corner tl" /><i className="corner tr" /><i className="corner bl" /><i className="corner br" />
        <div className="scanner-pct">{Math.round(pct)}%</div>
      </div>
      {readouts.length > 0 && (
        <div className="readouts">
          {readouts.map(([l, v], k) => (
            <div key={l} style={{ animationDelay: `${0.8 + k * 0.5}s` }}><b>{v}</b><span>{l}</span></div>
          ))}
        </div>
      )}
      <div className="bar" style={{ marginTop: 16 }}><i style={{ width: `${pct}%`, transition: "width .3s" }} /></div>
      <ol className="scan-steps">
        {steps.map((s, k) => (
          <li key={s} className={k < active ? "done" : k === active ? "now" : ""}>{s}</li>
        ))}
      </ol>
    </div>
  );
}
