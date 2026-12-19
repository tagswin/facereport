"use client";

import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import Diagram from "./Diagram";
import ShareScore from "./ShareScore";
import { loadDiagram } from "@/lib/face";
import type { Metrics, PublicReport } from "@/lib/types";
import { tierOf } from "@/lib/tier";

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <Report />
    </Suspense>
  );
}

function Loading() {
  return (
    <div className="status" style={{ padding: "80px 0" }}>
      <span className="spinner" /> Chargement du rapport…
    </div>
  );
}

function Report() {
  const { id } = useParams<{ id: string }>();
  const search = useSearchParams();
  const [data, setData] = useState<PublicReport | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [diagram, setDiagram] = useState<ReturnType<typeof loadDiagram>>(null);

  useEffect(() => {
    setDiagram(loadDiagram(id));
    const sid = search.get("session_id");
    fetch(`/api/report/${id}${sid ? `?session_id=${encodeURIComponent(sid)}` : ""}`)
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.error);
        setData(d);
        if (sid) window.history.replaceState(null, "", `/report/${id}`);
      })
      .catch((e) => setError(e.message || "Rapport introuvable."));
  }, [id, search]);

  if (error) return <p className="error" style={{ padding: "80px 0" }}>{error}</p>;
  if (!data) return <Loading />;

  const date = new Date().toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });

  return (
    <>
      <div className="rhead">
        <div>
          <p className="eyebrow">Rapport N° {id.slice(0, 8).toUpperCase()}</p>
          <h1 className="h2" style={{ marginTop: 10 }}>Ton rapport facial</h1>
        </div>
        <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
          <span className="muted small">{date}</span>
          <ShareScore data={data} diagram={diagram} />
          {data.paid && (
            <button className="btn ghost no-print" style={{ height: 40, padding: "0 18px" }} onClick={() => window.print()}>
              Enregistrer en PDF
            </button>
          )}
        </div>
      </div>

      {/* Diagramme + score global */}
      <div className="grid g2">
        <div className="card" style={{ padding: 14 }}>
          {diagram ? (
            <Diagram image={diagram.diagramImage} points={diagram.points} />
          ) : (
            <div className="diagram-empty">Le diagramme est visible sur l&apos;appareil utilisé pour l&apos;analyse. Ta photo n&apos;est pas conservée sur nos serveurs.</div>
          )}
          <p className="eyebrow" style={{ margin: "14px 8px 4px" }}>Repères, axe médian et tiers du visage</p>
        </div>

        <div className="card score-card" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 28 }}>
          <div>
            <p className="eyebrow" style={{ color: "#b3b8d8" }}>Score global</p>
            <div className="score-row" style={{ marginTop: 18 }}>
              <div className="score-big">
                {data.overall_score.toFixed(1)}
                <small>/ 10</small>
              </div>
              <div style={{ textAlign: "right" }}>
                <span className="tier big">{tierOf(data.overall_score).short}</span>
                <p className="small" style={{ marginTop: 8, color: "#b3b8d8" }}>{tierOf(data.overall_score).long}</p>
              </div>
            </div>
            <div className="bar"><i style={{ width: `${data.overall_score * 10}%` }} /></div>
            <p className="cat-comment" style={{ fontSize: 15 }}>{data.overall_summary}</p>
          </div>
          {data.strengths.length > 0 && (
            <div>
              <p className="eyebrow" style={{ marginBottom: 12 }}>Points forts</p>
              <div className="chips">{data.strengths.map((s) => <span key={s} className="chip">{s}</span>)}</div>
            </div>
          )}
        </div>
      </div>

      {/* Mesures */}
      <section className="section">
        <div className="section-head">
          <h2 className="h2">Mesures</h2>
          <span className="eyebrow">Calculées sur 468 repères</span>
        </div>
        <div className="card">
          <MetricsTable m={data.metrics} />
        </div>
      </section>

      {/* Catégories */}
      <section className="section">
        <div className="section-head">
          <h2 className="h2">Évaluation détaillée</h2>
          <span className="eyebrow">{data.categories.length + data.lockedCategories.length} catégories</span>
        </div>
        <div className="grid g3">
          {data.categories.map((c) => (
            <div key={c.key} className="card">
              <div className="cat-head">
                <span className="cat-label">{c.label}</span>
                <span className="cat-score">{c.score.toFixed(1)}<small>/10</small></span>
              </div>
              <div className="bar"><i style={{ width: `${c.score * 10}%` }} /></div>
              <p className="cat-comment">{c.comment}</p>
            </div>
          ))}
          {data.lockedCategories.map((c) => (
            <div key={c.key} className="card locked">
              <Lock />
              <span className="cat-label">{c.label}</span>
              <div className="ghost-lines" aria-hidden>
                <i style={{ width: "30%", height: 22, marginTop: 14 }} />
                <i style={{ width: "100%" }} /><i style={{ width: "88%" }} /><i style={{ width: "64%" }} />
              </div>
            </div>
          ))}
        </div>
      </section>

      {!data.paid && <Paywall id={id} price={data.priceCents} promo={data.promo} />}

      {/* Recommandations */}
      <section className="section">
        <div className="section-head">
          <h2 className="h2">Plan d&apos;amélioration</h2>
          <span className="eyebrow">Par priorité</span>
        </div>
        <div className="card">
          {data.recommendations.map((r) => (
            <div key={r.key} className="reco">
              <span className="cat-label">{r.label}</span>
              <span className="cat-comment">{r.advice}</span>
              <span className={`prio ${r.priority}`}>{prioLabel(r.priority)}</span>
            </div>
          ))}
          {data.lockedRecommendationCount > 0 && (
            <div className="reco locked">
              <span className="cat-label muted">+ {data.lockedRecommendationCount} recommandations</span>
              <div className="ghost-lines" aria-hidden><i style={{ width: "92%", marginTop: 4 }} /><i style={{ width: "70%" }} /></div>
              <span />
            </div>
          )}
        </div>
      </section>

      {data.photo_note && (
        <p className="muted small" style={{ marginTop: 28, maxWidth: 680 }}>
          Note sur la photo : {data.photo_note}
        </p>
      )}
      <p className="muted small" style={{ marginTop: 10, maxWidth: 680 }}>
        Ce rapport est une évaluation indicative générée par IA à partir d&apos;une seule photo. Il ne constitue pas un avis
        médical. Pour toute procédure esthétique, consulte un professionnel de santé qualifié.
      </p>
    </>
  );
}

function Paywall({ id, price, promo }: { id: string; price: number; promo: PublicReport["promo"] }) {
  const [adult, setAdult] = useState(false);
  const [waiver, setWaiver] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function pay() {
    setLoading(true);
    setError(null);
    try {
      const r = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reportId: id, adult, waiver }),
      });
      const d = await r.json();
      if (!r.ok || !d.url) throw new Error(d.error ?? "Paiement indisponible.");
      window.location.href = d.url;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur.");
      setLoading(false);
    }
  }

  const euros = fmtEuros(price);

  return (
    <section className="section no-print">
      <div className="card paywall">
        <div className="grid g2" style={{ alignItems: "end", gap: 32 }}>
          <div>
            <p className="eyebrow" style={{ color: "#b3b8d8" }}>Rapport complet</p>
            <h2 className="h2" style={{ marginTop: 12 }}>Débloque toutes tes notes et ton plan pour monter d&apos;un tier.</h2>
            <p className="muted" style={{ marginTop: 12 }}>
              Mâchoire, menton, pommettes, peau, cheveux, harmonie, potentiel photo, et chaque recommandation détaillée. Paiement unique, accès immédiat.
            </p>
          </div>
          <div>
            {promo && <PromoBadge promo={promo} />}
            <div className="price">{euros} €</div>
            {promo && (
              <p className="small" style={{ marginTop: 8, color: "#d6d9ec" }}>
                Prix spécial Noël jusqu&apos;au 31 décembre, puis {fmtEuros(promo.afterCents)} € à partir du 1er janvier.
              </p>
            )}
            <label className="check">
              <input type="checkbox" checked={adult} onChange={(e) => setAdult(e.target.checked)} />
              <span>Je confirme avoir 18 ans ou plus.</span>
            </label>
            <label className="check">
              <input type="checkbox" checked={waiver} onChange={(e) => setWaiver(e.target.checked)} />
              <span>
                Je demande l&apos;accès immédiat au rapport complet et je renonce à mon droit de rétractation dès son
                déblocage. J&apos;accepte les{" "}
                <a href="/cgv" target="_blank">CGV</a>.
              </span>
            </label>
            <button className="btn full" style={{ marginTop: 18 }} disabled={!adult || !waiver || loading} onClick={pay}>
              {loading ? "Redirection…" : "Débloquer le rapport"}
            </button>
            <p className="muted small" style={{ marginTop: 10 }}>Carte, Apple Pay, Google Pay · Paiement sécurisé Stripe</p>
            {error && <p className="error">{error}</p>}
          </div>
        </div>
      </div>
    </section>
  );
}

const fmtEuros = (c: number) => (c / 100).toLocaleString("fr-FR", { minimumFractionDigits: c % 100 ? 2 : 0 });

// Mention « Spécial Noël » avec compte à rebours, qui disparaît d'elle-même à la fin de l'offre.
function PromoBadge({ promo }: { promo: NonNullable<PublicReport["promo"]> }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  if (now !== null && now >= promo.endsAt) return null;
  const left = Math.max(0, promo.endsAt - (now ?? promo.endsAt));
  const d = Math.floor(left / 86400000);
  const h = Math.floor(left / 3600000) % 24;
  const m = Math.floor(left / 60000) % 60;
  const s = Math.floor(left / 1000) % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    <div className="promo">
      <span className="tier">Spécial Noël</span>
      {now !== null && (
        <span className="promo-timer">
          Fin dans {d > 0 ? `${d} j ` : ""}{pad(h)} h {pad(m)} min {pad(s)} s
        </span>
      )}
    </div>
  );
}

function MetricsTable({ m }: { m: Metrics }) {
  const rows: [string, string, string][] = [
    ["Indice de symétrie", `${m.symmetryPct.toFixed(0)} %`, "100 % = parfait"],
    ["Tiers du visage (haut / milieu / bas)", m.thirds.map((t) => t.toFixed(0)).join(" / "), "33 / 33 / 33"],
    ["Ratio hauteur / largeur", m.faceRatio.toFixed(2), "≈ 1,3 – 1,5"],
    ["Écart des yeux / largeur d'un œil", m.eyeSpacingRatio.toFixed(2), "≈ 1,0"],
    ["Inclinaison canthale", `${m.canthalTiltDeg > 0 ? "+" : ""}${m.canthalTiltDeg.toFixed(1)}°`, "légèrement positive"],
    ["Largeur bouche / nez", m.noseToMouthRatio.toFixed(2), "≈ 1,5"],
    ["Lèvre inférieure / supérieure", m.lipRatio.toFixed(2), "≈ 1,6"],
    ["Largeur mâchoire / pommettes", m.jawToCheekRatio.toFixed(2), "selon le profil"],
  ];
  return (
    <table className="metrics">
      <tbody>
        {rows.map(([a, b, c]) => (
          <tr key={a}><td>{a}</td><td>{b}</td><td>{c}</td></tr>
        ))}
      </tbody>
    </table>
  );
}

const prioLabel = (p: string) => (p === "high" ? "Priorité" : p === "medium" ? "Moyen" : "Bonus");

function Lock() {
  return (
    <svg className="lock" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1">
      <rect x="2.5" y="6" width="9" height="7" rx="1.5" />
      <path d="M4.5 6V4.5a2.5 2.5 0 0 1 5 0V6" />
    </svg>
  );
}
