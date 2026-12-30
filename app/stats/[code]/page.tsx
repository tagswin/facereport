"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import QrCode from "../../QrCode";

type S = {
  name: string;
  code: string;
  link: string;
  commissionPct: number;
  clicks: number;
  analyses: number;
  sales: number;
  commissionCents: number;
  paidOutCents: number;
};

const eur = (c: number) => (c / 100).toLocaleString("fr-FR", { style: "currency", currency: "EUR" });

export default function Page() {
  return (
    <Suspense fallback={null}>
      <Stats />
    </Suspense>
  );
}

// Page privée d'un influenceur : ses propres chiffres, sans accès au reste.
function Stats() {
  const { code } = useParams<{ code: string }>();
  const k = useSearchParams().get("k") ?? "";
  const [s, setS] = useState<S | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/stats/${encodeURIComponent(code)}?k=${encodeURIComponent(k)}`, { cache: "no-store" })
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.error);
        setS(d);
      })
      .catch((e) => setError(e.message || "Lien invalide."));
  }, [code, k]);

  if (error) return <p className="error" style={{ padding: "80px 0" }}>{error}</p>;
  if (!s) return <div className="status" style={{ padding: "80px 0" }}><span className="spinner" /> Chargement…</div>;

  return (
    <div style={{ padding: "48px 0" }}>
      <p className="eyebrow">Tes statistiques · commission {s.commissionPct} %</p>
      <h1 className="h2" style={{ marginTop: 10, marginBottom: 24 }}>{s.name}</h1>
      <div className="grid g4">
        {[
          ["Clics sur ton lien", String(s.clicks)],
          ["Analyses", String(s.analyses)],
          ["Clients payants", String(s.sales)],
          ["Commission à recevoir", eur(s.commissionCents - s.paidOutCents)],
        ].map(([l, v]) => (
          <div key={l} className="card soft">
            <p className="eyebrow">{l}</p>
            <p className="cat-score" style={{ marginTop: 10 }}>{v}</p>
          </div>
        ))}
      </div>
      <p className="muted small" style={{ marginTop: 16 }}>Déjà versé : {eur(s.paidOutCents)}. Chiffres mis à jour en temps réel.</p>
      <div className="card" style={{ marginTop: 24 }}>
        <p className="eyebrow">Ton lien à partager</p>
        <p className="promo-link">{s.link}</p>
        <QrCode link={s.link} code={s.code} />
        <p className="muted small" style={{ marginTop: 12 }}>
          Le QR code ouvre ton lien : les scans comptent comme des clics. Sur téléphone, tu peux aussi rester appuyé sur l&apos;image pour l&apos;enregistrer.
        </p>
      </div>
    </div>
  );
}
