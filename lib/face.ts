"use client";

import type { Metrics } from "./types";

// Tout ce fichier tourne dans le navigateur : la détection se fait en local.
const VERSION = "1.1.1"; // doit correspondre à @mediapipe/tasks-vision dans package.json
const WASM = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${VERSION}/wasm`;
const MODEL =
  "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task";

type Pt = { x: number; y: number };

// Contour du visage (FACEMESH_FACE_OVAL)
export const FACE_OVAL = [
  10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149,
  150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109,
];
const MIDLINE = [10, 9, 168, 6, 1, 2, 0, 17, 152];
const PAIRS: [number, number][] = [
  [33, 263], [133, 362], [70, 300], [105, 334], [61, 291], [129, 358], [234, 454], [172, 397], [58, 288], [136, 365], [50, 280],
];
// Points gardés pour dessiner le diagramme
export const DIAGRAM_IDS = Array.from(
  new Set([...FACE_OVAL, ...MIDLINE, 33, 133, 362, 263, 159, 145, 386, 374, 129, 358, 61, 291, 13, 14, 70, 300, 105, 334, 234, 454, 172, 397])
);

export type FaceResult = {
  apiImage: string; // crop couleur envoyé à l'analyse
  diagramImage: string; // même crop, affiché en N&B dans le rapport
  points: Record<number, Pt>; // coordonnées normalisées (0-1) dans le crop
  metrics: Metrics;
};

let landmarkerPromise: Promise<import("@mediapipe/tasks-vision").FaceLandmarker> | null = null;
function getLandmarker() {
  landmarkerPromise ??= (async () => {
    const { FaceLandmarker, FilesetResolver } = await import("@mediapipe/tasks-vision");
    const fileset = await FilesetResolver.forVisionTasks(WASM);
    return FaceLandmarker.createFromOptions(fileset, {
      baseOptions: { modelAssetPath: MODEL, delegate: "CPU" },
      runningMode: "IMAGE",
      numFaces: 2,
    });
  })();
  return landmarkerPromise;
}

export async function analyzeFile(file: File): Promise<FaceResult> {
  const img = await loadImage(file);
  const base = drawScaled(img, 1600);

  const landmarker = await getLandmarker();
  const res = landmarker.detect(base);
  if (!res.faceLandmarks.length) throw new Error("Aucun visage détecté. Prends une photo de face, bien éclairée.");
  if (res.faceLandmarks.length > 1) throw new Error("Plusieurs visages détectés. Une seule personne sur la photo.");

  const W = base.width;
  const H = base.height;
  const lm = res.faceLandmarks[0].map((p) => ({ x: p.x * W, y: p.y * H }));

  // Vérifie que la photo est de face (yaw approx. via position du nez entre les pommettes)
  const noseX = lm[1].x;
  const yaw = (noseX - lm[234].x) / (lm[454].x - lm[234].x);
  if (yaw < 0.35 || yaw > 0.65) throw new Error("Visage trop de profil. Regarde l'objectif, de face.");

  const metrics = computeMetrics(lm);

  // Crop carré autour du visage, avec marge pour les cheveux
  const xs = lm.map((p) => p.x);
  const ys = lm.map((p) => p.y);
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
  const size = Math.max(maxX - minX, maxY - minY) * 1.55;
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2 - (maxY - minY) * 0.08;
  const sx = Math.max(0, Math.min(W - size, cx - size / 2));
  const sy = Math.max(0, Math.min(H - size, cy - size / 2));
  const side = Math.min(size, W, H);

  const crop = document.createElement("canvas");
  crop.width = crop.height = 900;
  crop.getContext("2d")!.drawImage(base, sx, sy, side, side, 0, 0, 900, 900);

  const points: Record<number, Pt> = {};
  for (const id of DIAGRAM_IDS) {
    points[id] = { x: (lm[id].x - sx) / side, y: (lm[id].y - sy) / side };
  }

  const api = document.createElement("canvas");
  api.width = api.height = 768;
  api.getContext("2d")!.drawImage(crop, 0, 0, 768, 768);

  return {
    apiImage: api.toDataURL("image/jpeg", 0.88),
    diagramImage: crop.toDataURL("image/jpeg", 0.85),
    points,
    metrics,
  };
}

function computeMetrics(raw: Pt[]): Metrics {
  // Redresse l'inclinaison de la tête à partir des coins internes des yeux
  const roll = Math.atan2(raw[362].y - raw[133].y, raw[362].x - raw[133].x);
  const c = raw[168];
  const cos = Math.cos(-roll), sin = Math.sin(-roll);
  const p = raw.map(({ x, y }) => ({
    x: c.x + (x - c.x) * cos - (y - c.y) * sin,
    y: c.y + (x - c.x) * sin + (y - c.y) * cos,
  }));
  const d = (a: number, b: number) => Math.hypot(p[a].x - p[b].x, p[a].y - p[b].y);

  const faceW = d(234, 454);
  const midX = MIDLINE.reduce((s, i) => s + p[i].x, 0) / MIDLINE.length;
  const dev =
    PAIRS.reduce((s, [l, r]) => {
      const mirroredX = 2 * midX - p[r].x;
      return s + Math.hypot(p[l].x - mirroredX, p[l].y - p[r].y);
    }, 0) /
    PAIRS.length /
    faceW;
  const symmetryPct = Math.max(0, Math.min(100, 100 - dev * 400));

  const top = p[10].y, brow = p[9].y, sub = p[2].y, chin = p[152].y;
  const total = chin - top;
  const thirds: [number, number, number] = [
    ((brow - top) / total) * 100,
    ((sub - brow) / total) * 100,
    ((chin - sub) / total) * 100,
  ];

  const eyeW = (d(33, 133) + d(362, 263)) / 2;
  const tiltR = Math.atan2(p[133].y - p[33].y, Math.abs(p[33].x - p[133].x));
  const tiltL = Math.atan2(p[362].y - p[263].y, Math.abs(p[263].x - p[362].x));

  const upper = d(0, 13), lower = d(14, 17);

  return {
    symmetryPct: r1(symmetryPct),
    thirds: [r1(thirds[0]), r1(thirds[1]), r1(thirds[2])],
    faceRatio: r2(total / faceW),
    eyeSpacingRatio: r2(d(133, 362) / eyeW),
    canthalTiltDeg: r1(((tiltR + tiltL) / 2) * (180 / Math.PI)),
    noseToMouthRatio: r2(d(61, 291) / d(129, 358)),
    lipRatio: r2(upper > 0 ? lower / upper : 0),
    jawToCheekRatio: r2(d(172, 397) / faceW),
  };
}

const r1 = (n: number) => Math.round(n * 10) / 10;
const r2 = (n: number) => Math.round(n * 100) / 100;

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Image illisible. Utilise un JPG ou PNG."));
    img.src = url;
  });
}

function drawScaled(img: HTMLImageElement, max: number) {
  const s = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
  const c = document.createElement("canvas");
  c.width = Math.round(img.naturalWidth * s);
  c.height = Math.round(img.naturalHeight * s);
  c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
  return c;
}

// Le diagramme reste dans le navigateur (sessionStorage), jamais sur le serveur.
export function saveDiagram(id: string, r: Pick<FaceResult, "diagramImage" | "points">) {
  try {
    sessionStorage.setItem(`diagram:${id}`, JSON.stringify(r));
  } catch {}
}
export function loadDiagram(id: string): Pick<FaceResult, "diagramImage" | "points"> | null {
  try {
    const s = sessionStorage.getItem(`diagram:${id}`);
    return s ? JSON.parse(s) : null;
  } catch {
    return null;
  }
}
