"use client";

import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import Diagram from "./Diagram";
import Quiz from "./Quiz";
import ShareScore from "./ShareScore";
import { loadDiagram } from "@/lib/face";
import { loadAnswers, quizPending, saveQuiz, type QuizAnswers } from "@/lib/quiz";
import type { Metrics, PublicReport } from "@/lib/types";
import { TIERS, tierIndex, tierOf } from "@/lib/tier";
import { formatPrice, type Key } from "@/lib/i18n";
import { useLang } from "../../LangProvider";

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <Report />
    </Suspense>
  );
}

function Loading() {
  const { t } = useLang();
  return (
    <div className="status" style={{ padding: "80px 0" }}>
      <span className="spinner" /> {t("rep.loading")}
    </div>
  );
}

function Report() {
  const { id } = useParams<{ id: string }>();
  const { lang, t } = useLang();
  const search = useSearchParams();
  const [data, setData] = useState<PublicReport | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [diagram, setDiagram] = useState<ReturnType<typeof loadDiagram>>(null);
  const [quiz, setQuiz] = useState(false);
  const [answers, setAnswers] = useState<QuizAnswers>({});

  useEffect(() => {
    setDiagram(loadDiagram(id));
    setQuiz(quizPending(id));
    setAnswers(loadAnswers(id));
    const sid = search.get("session_id");
    fetch(`/api/report/${id}${sid ? `?session_id=${encodeURIComponent(sid)}` : ""}`)
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.error);
        setData(d);
        if (sid) window.history.replaceState(null, "", `/report/${id}`);
      })
      .catch((e) => setError(e.message || t("rep.notFound")));
  }, [id, search]);

  if (error) return <p className="error" style={{ padding: "80px 0" }}>{error}</p>;
  if (!data) return <Loading />;
  if (quiz && !data.paid) {
    return (
      <Quiz
        onDone={(a) => {
          saveQuiz(id, a);
          setAnswers(a);
          setQuiz(false);
          window.scrollTo(0, 0);
        }}
      />
    );
  }

  const score = data.overall_score;
  const date = new Date().toLocaleDateString(lang === "fr" ? "fr-FR" : "en-GB", { day: "numeric", month: "long", year: "numeric" });

  return (
    <>
      <div className="rhead">
        <div>
          <p className="eyebrow">{t("rep.number")} {id.slice(0, 8).toUpperCase()}</p>
          <h1 className="h2" style={{ marginTop: 10 }}>{t("rep.title")}</h1>
        </div>
        <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
          <span className="muted small">{date}</span>
          {score !== null && <ShareScore data={data} score={score} diagram={diagram} />}
          {data.paid && (
            <button className="btn ghost no-print" style={{ height: 40, padding: "0 18px" }} onClick={() => window.print()}>
              {t("rep.pdf")}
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
            <div className="diagram-empty">{t("rep.noDiagram")}</div>
          )}
          <p className="eyebrow" style={{ margin: "14px 8px 4px" }}>{t("rep.fig")}</p>
        </div>

        <div className="card score-card" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 28 }}>
          <div>
            <p className="eyebrow" style={{ color: "#b3b8d8" }}>{t("rep.overall")}</p>
            {score !== null ? (
              <>
                <div className="score-row" style={{ marginTop: 18 }}>
                  <div className="score-big">
                    {score.toFixed(1)}
                    <small>/ 10</small>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <span className="tier big">{tierOf(score).short}</span>
                    <p className="small" style={{ marginTop: 8, color: "#b3b8d8" }}>{t(tierOf(score).key)}</p>
                  </div>
                </div>
                <div className="bar"><i style={{ width: `${score * 10}%` }} /></div>
                <TierScale score={score} label={t("rep.scale")} />
                {answers.self && (
                  <p className="small" style={{ marginTop: 18, color: "#fff", fontWeight: 600 }}>
                    {t("quiz.compare", { n: answers.self, score: score.toFixed(1) })}
                  </p>
                )}
                <p className="cat-comment" style={{ fontSize: 15, marginTop: answers.self ? 8 : 18 }}>{data.overall_summary}</p>
              </>
            ) : (
              <>
                <div className="score-row" style={{ marginTop: 18 }}>
                  <div className="score-big">
                    <span className="score-blur" aria-hidden>?.?</span>
                    <small>/ 10</small>
                  </div>
                  <span className="tier big tier-locked"><Lock /> {t("rep.tierLocked")}</span>
                </div>
                <div className="bar" />
                <TierScale score={null} label={t("rep.scale")} />
                <p className="cat-comment" style={{ fontSize: 15, marginTop: 18 }}>
                  {answers.self && <><b style={{ color: "#fff" }}>{t("quiz.recap", { n: answers.self })}</b>{" "}</>}
                  {t("rep.lockedText")}
                </p>
                <a className="btn full no-print" style={{ marginTop: 20 }} href="#debloquer">{t("rep.lockedCta")}</a>
              </>
            )}
          </div>
          {data.strengths.length > 0 && (
            <div>
              <p className="eyebrow" style={{ marginBottom: 12 }}>{t("rep.strengths")}</p>
              <div className="chips">{data.strengths.map((s) => <span key={s} className="chip">{s}</span>)}</div>
            </div>
          )}
        </div>
      </div>

      {/* Déblocage, juste sous la note verrouillée */}
      {!data.paid && (
        <div id="debloquer" style={{ scrollMarginTop: 16 }}>
          {data.freeAccess && <FreeUnlock id={id} left={data.freeAccess.left} />}
          {!(data.freeAccess && data.freeAccess.left !== 0) && (
            <Paywall id={id} price={data.priceCents} promo={data.promo} />
          )}
        </div>
      )}

      {/* Mesures */}
      <section className="section">
        <div className="section-head">
          <h2 className="h2">{t("rep.metrics")}</h2>
          <span className="eyebrow">{t("rep.metricsSub")}</span>
        </div>
        <div className="card">
          <MetricsTable m={data.metrics} />
        </div>
      </section>

      {/* Catégories */}
      <section className="section">
        <div className="section-head">
          <h2 className="h2">{t("rep.detail")}</h2>
          <span className="eyebrow">{data.categories.length + data.lockedCategories.length} {t("rep.categories")}</span>
        </div>
        <div className="grid g3">
          {data.categories.map((c) => (
            <div key={c.key} className={c.score === null ? "card locked" : "card"}>
              <div className="cat-head">
                <span className="cat-label">{c.label}</span>
                {c.score !== null
                  ? <span className="cat-score">{c.score.toFixed(1)}<small>/10</small></span>
                  : <Lock />}
              </div>
              {c.score !== null && <div className="bar"><i style={{ width: `${c.score * 10}%` }} /></div>}
              <p className="cat-comment" style={c.score === null ? { marginTop: 12 } : undefined}>{c.comment}</p>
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

      {/* Recommandations */}
      <section className="section">
        <div className="section-head">
          <h2 className="h2">{t("rep.plan")}</h2>
          <span className="eyebrow">{t("rep.byPrio")}</span>
        </div>
        <div className="card">
          {data.recommendations.map((r) => (
            <div key={r.key} className="reco">
              <span className="cat-label">{r.label}</span>
              <span className="cat-comment">{r.advice}</span>
              <span className={`prio ${r.priority}`}>{t(`prio.${r.priority}` as Key)}</span>
            </div>
          ))}
          {data.lockedRecommendationCount > 0 && (
            <div className="reco locked">
              <span className="cat-label muted">+ {data.lockedRecommendationCount} {t("rep.moreRecos")}</span>
              <div className="ghost-lines" aria-hidden><i style={{ width: "92%", marginTop: 4 }} /><i style={{ width: "70%" }} /></div>
              <span />
            </div>
          )}
        </div>
      </section>

      {data.photo_note && (
        <p className="muted small" style={{ marginTop: 28, maxWidth: 680 }}>
          {t("rep.photoNote")} {data.photo_note}
        </p>
      )}
      <p className="muted small" style={{ marginTop: 10, maxWidth: 680 }}>
        {t("rep.disclaimer")}
      </p>
    </>
  );
}

function Paywall({ id, price, promo }: { id: string; price: number; promo: PublicReport["promo"] }) {
  const { lang, t } = useLang();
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
        body: JSON.stringify({ reportId: id, adult, waiver, lang }),
      });
      const d = await r.json();
      if (!r.ok || !d.url) throw new Error(d.error ?? t("pay.unavailable"));
      window.location.href = d.url;
    } catch (e) {
      setError(e instanceof Error ? e.message : t("err.unknown"));
      setLoading(false);
    }
  }

  const euros = formatPrice(price, lang);

  return (
    <section className="section no-print">
      <div className="card paywall">
        <div className="grid g2" style={{ alignItems: "end", gap: 32 }}>
          <div>
            <p className="eyebrow" style={{ color: "#b3b8d8" }}>{t("pay.eyebrow")}</p>
            <h2 className="h2" style={{ marginTop: 12 }}>{t("pay.title")}</h2>
            <p className="muted" style={{ marginTop: 12 }}>
              {t("pay.desc")}
            </p>
          </div>
          <div>
            {promo && <PromoBadge promo={promo} />}
            <div className="price">{euros}</div>
            {promo && (
              <p className="small" style={{ marginTop: 8, color: "#d6d9ec" }}>
                {t("pay.after", { price: formatPrice(promo.afterCents, lang) })}
              </p>
            )}
            <label className="check">
              <input type="checkbox" checked={adult} onChange={(e) => setAdult(e.target.checked)} />
              <span>{t("pay.adult")}</span>
            </label>
            <label className="check">
              <input type="checkbox" checked={waiver} onChange={(e) => setWaiver(e.target.checked)} />
              <span>
                {t("pay.waiver")}{" "}
                <a href="/cgv" target="_blank">{t("pay.cgv")}</a>.
              </span>
            </label>
            <button className="btn full" style={{ marginTop: 18 }} disabled={!adult || !waiver || loading} onClick={pay}>
              {loading ? t("pay.redirect") : t("pay.cta")}
            </button>
            <p className="muted small" style={{ marginTop: 10 }}>{t("pay.methods")}</p>
            {error && <p className="error">{error}</p>}
          </div>
        </div>
      </div>
    </section>
  );
}

// Déblocage gratuit, visible seulement par un influenceur passé par son lien secret.
function FreeUnlock({ id, left }: { id: string; left: number | null }) {
  const { lang, t } = useLang();
  const [adult, setAdult] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (left === 0) {
    return (
      <section className="section no-print">
        <p className="muted small">{t("vip.none")}</p>
      </section>
    );
  }

  async function unlock() {
    setLoading(true);
    setError(null);
    try {
      const r = await fetch("/api/free-unlock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reportId: id, adult, lang }),
      });
      const d = await r.json();
      if (!r.ok || !d.url) throw new Error(d.error ?? t("err.unknown"));
      window.location.href = d.url;
    } catch (e) {
      setError(e instanceof Error ? e.message : t("err.unknown"));
      setLoading(false);
    }
  }

  return (
    <section className="section no-print">
      <div className="card paywall">
        <div className="grid g2" style={{ alignItems: "end", gap: 32 }}>
          <div>
            <p className="eyebrow" style={{ color: "#b3b8d8" }}>{t("vip.eyebrow")}</p>
            <h2 className="h2" style={{ marginTop: 12 }}>{t("vip.title")}</h2>
            <p className="muted" style={{ marginTop: 12 }}>{t("vip.desc")}</p>
          </div>
          <div>
            <p className="small" style={{ color: "#d6d9ec" }}>
              {left === null ? t("vip.unlimited") : t("vip.left", { n: String(left) })}
            </p>
            <label className="check">
              <input type="checkbox" checked={adult} onChange={(e) => setAdult(e.target.checked)} />
              <span>{t("pay.adult")}</span>
            </label>
            <button className="btn full" style={{ marginTop: 18 }} disabled={!adult || loading} onClick={unlock}>
              {loading ? "…" : t("vip.cta")}
            </button>
            {error && <p className="error">{error}</p>}
          </div>
        </div>
      </div>
    </section>
  );
}

// Mention « Spécial Noël » avec compte à rebours, qui disparaît d'elle-même à la fin de l'offre.
function PromoBadge({ promo }: { promo: NonNullable<PublicReport["promo"]> }) {
  const { lang, t } = useLang();
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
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
      <span className="tier">{t("pay.xmas")}</span>
      {now !== null && (
        <span className="promo-timer">
          {t("pay.ends")} {d > 0 ? `${d} ${lang === "fr" ? "j" : "d"} ` : ""}{pad(h)} h {pad(m)} min {pad(s)} s
        </span>
      )}
    </div>
  );
}

// Échelle complète des tiers, du plus bas au plus haut, avec le niveau de la personne surligné.
function TierScale({ score, label }: { score: number | null; label: string }) {
  const mine = score === null ? -1 : tierIndex(score);
  return (
    <div className="tier-scale" aria-label={label}>
      {TIERS.map((tr, i) => (
        <span key={tr.short} className={i === mine ? "on" : i < mine ? "below" : ""}>{tr.short}</span>
      ))}
    </div>
  );
}

function MetricsTable({ m }: { m: Metrics }) {
  const { lang, t } = useLang();
  const n = (v: number, d: number) => (lang === "fr" ? v.toFixed(d).replace(".", ",") : v.toFixed(d));
  const rows: [string, string, string][] = [
    [t("m.sym"), `${m.symmetryPct.toFixed(0)}${lang === "fr" ? " %" : "%"}`, t("m.symRef")],
    [t("m.thirds"), m.thirds.map((x) => x.toFixed(0)).join(" / "), "33 / 33 / 33"],
    [t("m.ratio"), n(m.faceRatio, 2), `≈ ${n(1.3, 1)} – ${n(1.5, 1)}`],
    [t("m.eyes"), n(m.eyeSpacingRatio, 2), `≈ ${n(1, 1)}`],
    [t("m.tilt"), `${m.canthalTiltDeg > 0 ? "+" : ""}${n(m.canthalTiltDeg, 1)}°`, t("m.tiltRef")],
    [t("m.mouth"), n(m.noseToMouthRatio, 2), `≈ ${n(1.5, 1)}`],
    [t("m.lips"), n(m.lipRatio, 2), `≈ ${n(1.6, 1)}`],
    [t("m.jaw"), n(m.jawToCheekRatio, 2), t("m.jawRef")],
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


function Lock() {
  return (
    <svg className="lock" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1">
      <rect x="2.5" y="6" width="9" height="7" rx="1.5" />
      <path d="M4.5 6V4.5a2.5 2.5 0 0 1 5 0V6" />
    </svg>
  );
}
