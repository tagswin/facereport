"use client";

import { useCallback, useEffect, useState } from "react";
import QrCode from "../QrCode";

type Stats = {
  clicks: number;
  analyses: number;
  sales: number;
  revenueCents: number;
  commissionCents: number;
  paidOutCents: number;
  freeUnlocks: number;
};
type Row = {
  code: string;
  name: string;
  commissionPct: number;
  link: string;
  statsLink: string;
  freeLink: string;
  freeQuota: number | null;
  stats: Stats;
};

const eur = (c: number) => (c / 100).toLocaleString("fr-FR", { style: "currency", currency: "EUR" });
const conv = (a: number, b: number) => (b > 0 ? `${Math.round((a / b) * 100)} %` : "–");

export default function Admin() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [needLogin, setNeedLogin] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [qrFor, setQrFor] = useState<string | null>(null); // influenceur dont le QR code est affiché

  const load = useCallback(async () => {
    const r = await fetch("/api/admin/affiliates", { cache: "no-store" });
    if (r.status === 401) return setNeedLogin(true);
    const d = await r.json();
    if (!r.ok) return setError(d.error ?? "Erreur.");
    setNeedLogin(false);
    setRows(d.affiliates);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function call(method: string, body?: object, query = "") {
    setError(null);
    const r = await fetch(`/api/admin/affiliates${query}`, {
      method,
      headers: { "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) setError(d.error ?? "Erreur.");
    await load();
    return r.ok;
  }

  if (needLogin) return <Login onDone={load} />;
  if (!rows) return <div className="status" style={{ padding: "80px 0" }}><span className="spinner" /> Chargement…</div>;

  const t = rows.reduce(
    (s, r) => ({
      clicks: s.clicks + r.stats.clicks,
      sales: s.sales + r.stats.sales,
      revenue: s.revenue + r.stats.revenueCents,
      due: s.due + r.stats.commissionCents - r.stats.paidOutCents,
    }),
    { clicks: 0, sales: 0, revenue: 0, due: 0 }
  );

  return (
    <div style={{ padding: "48px 0" }}>
      <div className="section-head">
        <h1 className="h2">Influenceurs</h1>
        <button
          className="btn ghost"
          style={{ height: 40, padding: "0 18px" }}
          onClick={async () => { await fetch("/api/admin/login", { method: "DELETE" }); setNeedLogin(true); }}
        >
          Se déconnecter
        </button>
      </div>

      <div className="grid g4" style={{ marginBottom: 24 }}>
        {[
          ["Clics", String(t.clicks)],
          ["Ventes", String(t.sales)],
          ["Chiffre d'affaires", eur(t.revenue)],
          ["Commissions à verser", eur(t.due)],
        ].map(([l, v]) => (
          <div key={l} className="card soft">
            <p className="eyebrow">{l}</p>
            <p className="cat-score" style={{ marginTop: 10 }}>{v}</p>
          </div>
        ))}
      </div>

      <NewAffiliate onCreate={(b) => call("POST", b)} />
      {error && <p className="error">{error}</p>}

      <div className="card" style={{ marginTop: 16, overflowX: "auto" }}>
        {rows.length === 0 ? (
          <p className="muted">Aucun influenceur pour l&apos;instant. Ajoute le premier ci-dessus.</p>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Influenceur</th><th>Clics</th><th>Analyses</th><th>Ventes</th><th>Conversion</th>
                <th>CA</th><th>Commission</th><th>À verser</th><th>Gratuits</th><th></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const due = r.stats.commissionCents - r.stats.paidOutCents;
                return (
                  <tr key={r.code}>
                    <td>
                      <strong>{r.name}</strong>
                      <div className="muted small">{r.link}</div>
                      <div className="admin-actions">
                        <button onClick={() => navigator.clipboard.writeText(r.link)}>Copier le lien</button>
                        <button aria-expanded={qrFor === r.code} onClick={() => setQrFor(qrFor === r.code ? null : r.code)}>
                          {qrFor === r.code ? "Masquer le QR code" : "QR code"}
                        </button>
                        <button onClick={() => navigator.clipboard.writeText(r.statsLink)}>Copier sa page de stats</button>
                        <button
                          title="Lien personnel à envoyer en privé à l'influenceur : ses rapports deviennent gratuits sur son téléphone. À ne pas mettre en bio."
                          onClick={() => navigator.clipboard.writeText(r.freeLink)}
                        >
                          Copier son lien d&apos;accès gratuit
                        </button>
                        <button
                          onClick={() => {
                            if (window.confirm(`Changer le lien d'accès gratuit de ${r.name} ? L'ancien ne marchera plus, même sur son téléphone : il faudra lui renvoyer le nouveau.`))
                              call("PATCH", { code: r.code, regenerateFreeKey: true });
                          }}
                        >
                          Changer le lien gratuit
                        </button>
                        <button
                          onClick={() => {
                            const v = window.prompt(
                              `Nombre de rapports gratuits pour ${r.name} (laisser vide = illimité)`,
                              r.freeQuota === null ? "" : String(r.freeQuota)
                            );
                            if (v === null) return;
                            const q = v.trim() === "" ? null : Number(v.trim());
                            call("PATCH", { code: r.code, freeQuota: q });
                          }}
                        >
                          Gratuits : {r.freeQuota === null ? "illimité" : r.freeQuota} · modifier
                        </button>
                        <button
                          onClick={() => {
                            const v = window.prompt(`Nouvelle commission pour ${r.name} (en %)`, String(r.commissionPct));
                            if (v !== null) call("PATCH", { code: r.code, commissionPct: Number(v.replace(",", ".")) });
                          }}
                        >
                          {r.commissionPct} % · modifier
                        </button>
                        <button
                          onClick={() => {
                            if (window.confirm(`Supprimer ${r.name} ? Son lien ne fonctionnera plus.`)) call("DELETE", undefined, `?code=${r.code}`);
                          }}
                        >
                          Supprimer
                        </button>
                      </div>
                      {qrFor === r.code && <QrCode link={r.link} code={r.code} />}
                    </td>
                    <td>{r.stats.clicks}</td>
                    <td>{r.stats.analyses}</td>
                    <td>{r.stats.sales}</td>
                    <td>{conv(r.stats.sales, r.stats.clicks)}</td>
                    <td>{eur(r.stats.revenueCents)}</td>
                    <td>{eur(r.stats.commissionCents)}</td>
                    <td><strong>{eur(due)}</strong></td>
                    <td>
                      {r.stats.freeUnlocks}
                      {r.freeQuota !== null && ` / ${r.freeQuota}`}
                      {r.freeQuota !== null && r.stats.freeUnlocks > 0 && (
                        <div className="admin-actions">
                          <button onClick={() => call("PATCH", { code: r.code, resetFreeUnlocks: true })}>Remettre à 0</button>
                        </div>
                      )}
                    </td>
                    <td>
                      {due > 0 && (
                        <button
                          className="btn ghost"
                          style={{ height: 34, padding: "0 14px", fontSize: 12 }}
                          onClick={() => {
                            if (window.confirm(`Confirmer que tu as versé ${eur(due)} à ${r.name} ?`)) call("PATCH", { code: r.code, markPaidOut: true });
                          }}
                        >
                          Marquer versé
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
      <p className="muted small" style={{ marginTop: 14 }}>
        Une vente est attribuée au dernier lien d&apos;influenceur cliqué dans les 30 jours avant l&apos;analyse. Conversion = ventes / clics.
      </p>
    </div>
  );
}

function NewAffiliate({ onCreate }: { onCreate: (b: { name: string; code: string; commissionPct: number }) => Promise<boolean> }) {
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [pct, setPct] = useState("30");
  const [busy, setBusy] = useState(false);

  return (
    <form
      className="card admin-form"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        const ok = await onCreate({ name, code, commissionPct: Number(pct.replace(",", ".")) });
        setBusy(false);
        if (ok) { setName(""); setCode(""); }
      }}
    >
      <label>
        <span className="eyebrow">Nom</span>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Lucas (TikTok)" required />
      </label>
      <label>
        <span className="eyebrow">Code du lien</span>
        <input
          value={code}
          onChange={(e) => setCode(e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, ""))}
          placeholder="lucas"
          required
        />
      </label>
      <label>
        <span className="eyebrow">Commission %</span>
        <input value={pct} onChange={(e) => setPct(e.target.value)} inputMode="decimal" required />
      </label>
      <button className="btn" disabled={busy} style={{ height: 44 }}>Ajouter</button>
    </form>
  );
}

function Login({ onDone }: { onDone: () => void }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  return (
    <form
      className="card"
      style={{ maxWidth: 380, margin: "80px auto" }}
      onSubmit={async (e) => {
        e.preventDefault();
        setError(null);
        const r = await fetch("/api/admin/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ password }),
        });
        const d = await r.json().catch(() => ({}));
        if (!r.ok) return setError(d.error ?? "Erreur.");
        onDone();
      }}
    >
      <p className="eyebrow">Espace admin</p>
      <input
        type="password"
        className="admin-input"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Mot de passe"
        autoFocus
      />
      <button className="btn full" style={{ marginTop: 14 }}>Se connecter</button>
      {error && <p className="error">{error}</p>}
    </form>
  );
}
