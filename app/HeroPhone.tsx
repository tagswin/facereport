"use client";

import { useLang } from "./LangProvider";

// Visuel de l'accueil : un téléphone qui « scanne » un visage d'exemple.
// Pour changer la photo : remplacer public/hero.jpg (588 × 736 px), puis ajuster
// les coordonnées de HERO_POINTS ci-dessous si le visage n'est pas placé pareil.
const HERO_IMAGE = { src: "/hero.jpg", w: 588, h: 736 };
const HERO_POINTS = {
  midline: [291, 190, 300, 490],
  thirds: [218, 333, 470],
  eyes: [198, 276, 380, 258],
  jaw: "M165 300 Q170 400 230 448 Q265 478 300 482 Q338 478 372 446 Q425 398 432 296",
  nose: "M262 336 L291 352 L322 334",
  dots: [[198, 276], [380, 258], [228, 272], [348, 262], [291, 352], [300, 482], [244, 400], [342, 396], [230, 448], [372, 446]],
};

export default function HeroPhone() {
  const p = HERO_POINTS;
  const { lang, t } = useLang();
  return (
    <div className="art" aria-hidden>
      <div className="orb o1" />
      <div className="orb o2" />
      <div className="phone">
        <div className="screen">
          <div className="notch" />
          <div className="sbar">9:41</div>
          <svg viewBox="40 150 508 586" preserveAspectRatio="xMidYMin slice">
            <image href={HERO_IMAGE.src} x="0" y="0" width={HERO_IMAGE.w} height={HERO_IMAGE.h} />
            <rect width={HERO_IMAGE.w} height={HERO_IMAGE.h} fill="#020414" opacity=".38" />
            <radialGradient id="hv" cx=".5" cy=".42" r=".6">
              <stop offset=".55" stopOpacity="0" />
              <stop offset="1" stopOpacity=".85" />
            </radialGradient>
            <rect width={HERO_IMAGE.w} height={HERO_IMAGE.h} fill="url(#hv)" />
            <g stroke="#c6ff3d" strokeWidth="1.6" fill="none">
              <line x1={p.midline[0]} y1={p.midline[1]} x2={p.midline[2]} y2={p.midline[3]} strokeDasharray="5 5" />
              {p.thirds.map((y) => (
                <line key={y} x1="150" y1={y + 4} x2="440" y2={y - 4} strokeDasharray="3 6" stroke="#fff" />
              ))}
              <line x1={p.eyes[0]} y1={p.eyes[1]} x2={p.eyes[2]} y2={p.eyes[3]} />
              <path d={p.jaw} />
              <path d={p.nose} />
            </g>
            <g fill="#c6ff3d">
              {p.dots.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="3.5" />)}
            </g>
            <g fontFamily="Inter, sans-serif" fontSize="13" fontWeight="600" fill="#fff">
              {p.thirds.map((y) => <text key={y} x="445" y={y + 4}>1/3</text>)}
            </g>
          </svg>
          <div className="scan" />
          <div className="hud">
            <div className="hud-row">
              <div>
                <div className="hud-score">7.4<small> /10</small></div>
                <div className="small" style={{ color: "#9a9caa", fontSize: 11 }}>{t("hero.score")}</div>
              </div>
              <span className="tier">HTN · TOP 15%</span>
            </div>
            <div className="hud-bars">
              {([[t("hero.jaw"), 8.2], [t("hero.eyes"), 7.9], [t("hero.sym"), 7.4]] as const).map(([l, v]) => (
                <div key={l}>{l}<i style={{ ["--w" as string]: `${Number(v) * 10}%` }} />{v}</div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="float a"><b>{lang === "fr" ? "+4,1°" : "+4.1°"}</b><span>{t("hero.tilt")}</span></div>
      <div className="float b"><b>{lang === "fr" ? "0,94" : "0.94"}</b><span>{t("hero.thirds")}</span></div>
      <div className="float c"><b>Hunter eyes</b><span>{t("hero.detected")}</span></div>
    </div>
  );
}
