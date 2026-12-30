"use client";

import { useState } from "react";
import { BRAND } from "@/lib/brand";
import { FACE_OVAL } from "@/lib/face";
import type { PublicReport } from "@/lib/types";
import { tierOf } from "@/lib/tier";
import { translate, type Lang } from "@/lib/i18n";
import { useLang } from "../../LangProvider";

type Pt = { x: number; y: number };
type DiagramData = { diagramImage: string; points: Record<number, Pt> } | null;

const W = 1080;
const H = 1920;
const INK = "#ffffff";
const INK3 = "#8e91a0";
const LINE = "#23263a";
const ACID = "#c6ff3d";
const SERIF = '"Inter Tight", Inter, -apple-system, Arial, sans-serif';
const SANS = 'Inter, -apple-system, "Helvetica Neue", Arial, sans-serif';

// Bouton « Partager mon score » : visible une fois le rapport débloqué, génère une image au format story (1080×1920) dans le navigateur.
// La photo n'est ajoutée que si la personne le choisit, et ne quitte jamais son appareil.
export default function ShareScore({ data, score, diagram }: { data: PublicReport; score: number; diagram: DiagramData }) {
  const { lang, t } = useLang();
  const [withPhoto, setWithPhoto] = useState(false);
  const [busy, setBusy] = useState(false);

  async function share() {
    setBusy(true);
    try {
      const blob = await render(data, score, withPhoto ? diagram : null, lang);
      const file = new File([blob], `${BRAND.toLowerCase()}-score.png`, { type: "image/png" });
      const nav = navigator as Navigator & { canShare?: (d: { files: File[] }) => boolean };
      if (nav.canShare?.({ files: [file] })) {
        await nav.share({ files: [file], title: `${t("share.title")} ${BRAND}` }).catch(() => {});
      } else {
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = file.name;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 2000);
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="share no-print">
      <button className="btn ghost" style={{ height: 40, padding: "0 18px" }} onClick={share} disabled={busy}>
        {busy ? t("share.busy") : t("share.btn")}
      </button>
      {diagram && (
        <label className="check" style={{ marginTop: 0 }}>
          <input type="checkbox" checked={withPhoto} onChange={(e) => setWithPhoto(e.target.checked)} />
          <span>{t("share.photo")}</span>
        </label>
      )}
    </div>
  );
}

async function render(data: PublicReport, overall: number, diagram: DiagramData, lang: Lang): Promise<Blob> {
  await Promise.all([
    document.fonts.load(`800 200px ${SERIF}`),
    document.fonts.load(`500 30px ${SANS}`),
  ]).catch(() => {});

  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d")!;
  const bg = ctx.createRadialGradient(W * 0.3, H * 0.12, 0, W * 0.3, H * 0.12, H * 0.9);
  bg.addColorStop(0, "#1b2ba0");
  bg.addColorStop(0.35, "#0b1140");
  bg.addColorStop(1, "#05060c");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  ctx.textBaseline = "alphabetic";

  const M = 90; // marge
  // En-tête
  ctx.fillStyle = INK;
  ctx.font = `800 76px ${SERIF}`;
  ctx.fillText(BRAND, M, 170);
  const bw = ctx.measureText(BRAND).width;
  ctx.font = `500 20px ${SANS}`;
  ctx.fillStyle = INK3;
  spaced(ctx, "FACE SCAN", M + bw + 16, 140, 4);
  line(ctx, M, 220, W - M, 220, LINE);

  let y = 300;
  if (diagram) {
    const size = 760;
    const ix = (W - size) / 2;
    const img = await loadImg(diagram.diagramImage);
    const tmp = document.createElement("canvas");
    tmp.width = tmp.height = size;
    const t = tmp.getContext("2d")!;
    t.drawImage(img, 0, 0, size, size);
    grayscale(t, size);
    drawOverlay(t, diagram.points, size);
    ctx.save();
    roundRect(ctx, ix, y, size, size, 36);
    ctx.clip();
    ctx.drawImage(tmp, ix, y);
    ctx.restore();
    y += size + 100;
  } else {
    y = 520;
  }

  // Score global
  ctx.fillStyle = INK3;
  ctx.font = `500 24px ${SANS}`;
  spaced(ctx, translate(lang, "share.label"), M, y, 5);
  const ly = y;
  const big = diagram ? 210 : 380;
  ctx.fillStyle = INK;
  ctx.font = `800 ${big}px ${SERIF}`;
  const score = overall.toFixed(1);
  const sy = y + big * 0.92;
  ctx.fillText(score, M - 6, sy);
  const sw = ctx.measureText(score).width;
  ctx.font = `36px ${SANS}`;
  ctx.fillStyle = INK3;
  ctx.fillText("/ 10", M + sw + 14, sy);
  y = sy + 50;
  line(ctx, M, y, W - M, y, LINE, 4);
  // Tier
  const tier = tierOf(overall).short.toUpperCase();
  ctx.font = `800 46px ${SERIF}`;
  const tw = ctx.measureText(tier).width;
  ctx.fillStyle = ACID;
  roundRect(ctx, W - M - tw - 56, ly - 58, tw + 56, 84, 42);
  ctx.fill();
  ctx.fillStyle = "#07080d";
  ctx.fillText(tier, W - M - tw - 28, ly);
  line(ctx, M, y, M + (W - 2 * M) * (overall / 10), y, ACID, 4);
  y += diagram ? 80 : 90;

  // Premières catégories (autant que la place le permet au-dessus du pied)
  for (const cat of data.categories.slice(0, 3)) {
    if (y > H - 330) break;
    ctx.fillStyle = INK;
    ctx.font = `500 26px ${SANS}`;
    spaced(ctx, cat.label.toUpperCase(), M, y, 4);
    ctx.font = `800 64px ${SERIF}`;
    const v = (cat.score ?? 0).toFixed(1);
    ctx.fillText(v, W - M - ctx.measureText(v).width, y + 8);
    y += 44;
    line(ctx, M, y, W - M, y, LINE);
    y += diagram ? 56 : 90;
  }

  // Pied : appel à l'action
  const host = siteHost();
  ctx.fillStyle = INK;
  ctx.font = `800 72px ${SERIF}`;
  ctx.fillText(translate(lang, "share.cta"), M, H - 170);
  ctx.font = `500 28px ${SANS}`;
  ctx.fillStyle = INK3;
  spaced(ctx, host.toUpperCase(), M, H - 110, 4);

  return new Promise((resolve, reject) =>
    c.toBlob((b) => (b ? resolve(b) : reject(new Error("Image impossible à créer."))), "image/png")
  );
}

function siteHost() {
  const env = process.env.NEXT_PUBLIC_SITE_URL;
  try {
    return new URL(env || window.location.origin).host.replace(/^www\./, "");
  } catch {
    return window.location.host;
  }
}

function spaced(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, gap: number) {
  for (const ch of text) {
    ctx.fillText(ch, x, y);
    x += ctx.measureText(ch).width + gap;
  }
}

function line(ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, color: string, w = 2) {
  ctx.strokeStyle = color;
  ctx.lineWidth = w;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function loadImg(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const i = new Image();
    i.onload = () => resolve(i);
    i.onerror = () => reject(new Error("Image illisible."));
    i.src = src;
  });
}

// Noir et blanc, légèrement assombri (même rendu que le diagramme du rapport, compatible tous navigateurs).
function grayscale(t: CanvasRenderingContext2D, size: number) {
  const d = t.getImageData(0, 0, size, size);
  const p = d.data;
  for (let i = 0; i < p.length; i += 4) {
    const g = (0.299 * p[i] + 0.587 * p[i + 1] + 0.114 * p[i + 2]) * 0.92;
    const v = Math.max(0, Math.min(255, (g - 128) * 1.08 + 128));
    p[i] = p[i + 1] = p[i + 2] = v;
  }
  t.putImageData(d, 0, 0);
}

// Traits fins : contour du visage et tiers.
function drawOverlay(t: CanvasRenderingContext2D, pts: Record<number, Pt>, size: number) {
  const P = (i: number) => ({ x: pts[i].x * size, y: pts[i].y * size });
  t.strokeStyle = "rgba(255,255,255,0.6)";
  t.lineWidth = 2;
  t.beginPath();
  FACE_OVAL.forEach((i, k) => (k ? t.lineTo(P(i).x, P(i).y) : t.moveTo(P(i).x, P(i).y)));
  t.closePath();
  t.stroke();
  const L = P(234).x - size * 0.06;
  const R = P(454).x + size * 0.06;
  t.strokeStyle = "#fff";
  [10, 9, 2, 152].forEach((i, k) => {
    t.setLineDash(k === 0 || k === 3 ? [] : [10, 10]);
    t.beginPath();
    t.moveTo(L, P(i).y);
    t.lineTo(R, P(i).y);
    t.stroke();
  });
  t.setLineDash([]);
}
