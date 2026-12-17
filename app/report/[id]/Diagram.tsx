"use client";

import { FACE_OVAL } from "@/lib/face";

type Pt = { x: number; y: number };

// Diagramme analytique : photo N&B + traits fins dessinés depuis les repères détectés.
export default function Diagram({ image, points }: { image: string; points: Record<number, Pt> }) {
  const P = (i: number) => ({ x: points[i].x * 100, y: points[i].y * 100 });
  const oval = FACE_OVAL.map((i) => `${P(i).x},${P(i).y}`).join(" ");
  const thirds = [10, 9, 2, 152].map((i) => P(i).y);
  const top = P(10), chin = P(152);
  const L = P(234).x - 6, R = P(454).x + 6;
  const roman = ["I", "II", "III"];

  const line = { stroke: "#fff", strokeWidth: 1, vectorEffect: "non-scaling-stroke" as const, fill: "none" };
  const faint = { ...line, strokeOpacity: 0.55 };

  return (
    <div className="diagram">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={image} alt="Diagramme du visage" />
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">
        <polygon points={oval} {...faint} />
        {/* axe médian */}
        <line x1={(top.x + chin.x) / 2} y1={top.y - 6} x2={(top.x + chin.x) / 2} y2={chin.y + 4} {...faint} strokeDasharray="2 3" />
        {/* tiers */}
        {thirds.map((y, i) => (
          <line key={i} x1={L} y1={y} x2={R} y2={y} {...line} strokeDasharray={i === 0 || i === 3 ? "" : "3 3"} />
        ))}
        {thirds.slice(0, 3).map((y, i) => (
          <text key={i} x={R + 1.5} y={(y + thirds[i + 1]) / 2 + 1} fill="#fff" fontSize="3" fontFamily="Inter, sans-serif" letterSpacing="0.3">
            {roman[i]}
          </text>
        ))}
        {/* ligne des yeux + coins */}
        <line x1={P(33).x - 3} y1={P(33).y} x2={P(263).x + 3} y2={P(263).y} {...faint} />
        {[33, 133, 362, 263].map((i) => (
          <circle key={i} cx={P(i).x} cy={P(i).y} r="0.7" fill="#fff" />
        ))}
        {/* largeur nez et bouche */}
        {[[129, 358], [61, 291]].map(([a, b]) => (
          <g key={a}>
            <line x1={P(a).x} y1={P(a).y} x2={P(b).x} y2={P(b).y} {...line} />
            <line x1={P(a).x} y1={P(a).y - 1.2} x2={P(a).x} y2={P(a).y + 1.2} {...line} />
            <line x1={P(b).x} y1={P(b).y - 1.2} x2={P(b).x} y2={P(b).y + 1.2} {...line} />
          </g>
        ))}
        {/* mâchoire */}
        <line x1={P(172).x} y1={P(172).y} x2={chin.x} y2={chin.y} {...faint} />
        <line x1={P(397).x} y1={P(397).y} x2={chin.x} y2={chin.y} {...faint} />
        {[172, 397, 234, 454, 152].map((i) => (
          <circle key={i} cx={P(i).x} cy={P(i).y} r="0.6" fill="#fff" />
        ))}
      </svg>
    </div>
  );
}
