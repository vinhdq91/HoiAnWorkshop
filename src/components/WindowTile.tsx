"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Lantern } from "./Brand";

const FLOWERS = [
  [470, 545, 24], [440, 575, 28], [488, 590, 30], [408, 602, 20], [462, 612, 26],
  [492, 505, 18], [420, 560, 15], [380, 620, 17], [482, 470, 12],
];

function Shutter({ className, x }: { className: string; x: number }) {
  return (
    <g className={className}>
      <path d={`M${x} 180h100v284h-100z`} fill="#285443" />
      {Array.from({ length: 13 }, (_, i) => (
        <g key={i}>
          <path d={`M${x + 12} ${196 + i * 20}h76v12h-76z`} fill="#17332a" />
          <path d={`M${x + 12} ${196 + i * 20}h76v3h-76z`} fill="#4b8069" />
        </g>
      ))}
      <path d={`M${x + 1} 181h98v282h-98z`} fill="none" stroke="#143026" strokeWidth="3" />
    </g>
  );
}

/** A Hoi An wall with a shuttered window. The shutters open on load (hero.css) and on click. */
export function WindowTile() {
  const t = useTranslations("hero");
  const [shut, setShut] = useState(false);

  return (
    <button
      className={`tile tile-window${shut ? " shut" : ""}`}
      aria-label={t("window")}
      data-cursor={t("windowCursor")}
      onClick={() => setShut(!shut)}
    >
      <svg viewBox="0 0 500 640" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id="wall-light" x2="1" y2="1">
            <stop stopColor="#f3b935" />
            <stop offset="1" stopColor="#d48f0f" />
          </linearGradient>
          <linearGradient id="dusk" x2="0" y2="1">
            <stop stopColor="#0f2f3d" />
            <stop offset=".6" stopColor="#c9603a" />
          </linearGradient>
          <clipPath id="window-opening">
            <path d="M150 180H350V464H150Z" />
          </clipPath>
        </defs>

        {/* wall and roof tiles */}
        <path fill="url(#wall-light)" d="M0 0H500V640H0Z" />
        <path d="M0 560Q120 530 250 566T500 548V640H0Z" fill="#b87607" />
        <path d="M30 300q40-20 60 10t-30 50q-50 0-30-60M390 110q40-10 60 20t-30 30q-50-10-30-50" fill="#fbd06a66" />
        <path d="M0 60H500V92Q250 104 0 92Z" fill="#a8690466" />
        {Array.from({ length: 17 }, (_, i) => (
          <g key={i}>
            <path d={`M${i * 32 - 22} 0h26v52a13 13 0 0 1-26 0z`} fill="#8a3f25" />
            <path d={`M${i * 32 - 8} 0h12v52a13 13 0 0 1-12 12z`} fill="#652a17" />
          </g>
        ))}
        <path d="M0 0H500V14H0Z" fill="#43200f" />

        {/* the river at dusk */}
        <g clipPath="url(#window-opening)">
          <path fill="url(#dusk)" d="M150 180H350V380H150Z" />
          <circle cx="296" cy="232" r="25" fill="#f9e3ac" />
          <path d="M150 350V316L176 300L206 318V306L240 288L276 308V322H306L330 306L350 316V362H150Z" fill="#1a2a2a" />
          <path d="M172 326h9v12h-9zM222 318h9v14h-9zM248 318h9v14h-9zM324 326h9v12h-9z" fill="#ffc64d" />
          <path d="M150 358H350V464H150Z" fill="#1f5c61" />
          <path d="M270 372h52M278 384h34M170 378h44M166 446h60M280 438h50" stroke="#f9c777" strokeWidth="3" />
          <path d="M176 404Q232 430 300 400L284 424Q234 436 196 424Z" fill="#5d321f" />
          <path d="M220 412L227 388H243L250 412Z" fill="#b5341f" />
          <path d="M213 390L235 372L257 390Z" fill="#f5ecda" />
          <Lantern x={184} y={238} scale={0.62} sway />
          <Lantern x={232} y={214} scale={0.46} colour="#e5a31b" sway />
        </g>
        <path d="M144 174H356V470H144Z" fill="none" stroke="#143026" strokeWidth="12" />
        <path d="M128 470H372V488H128Z" fill="#8a3f25" />
        <path d="M128 488H372L360 498H140Z" fill="#a86904" />
        <Shutter className="shL" x={150} />
        <Shutter className="shR" x={250} />

        <path d="M0 108Q250 168 500 100" stroke="#43200f" strokeWidth="3" fill="none" />
        <Lantern x={70} y={162} scale={1.15} sway />
        <Lantern x={430} y={156} scale={1.2} colour="#2f7d74" sway />
        <Lantern x={250} y={164} scale={0.8} colour="#c43a22" sway />

        {/* bougainvillea */}
        <path d="M500 450Q450 520 372 622" stroke="#2c5a3c" strokeWidth="7" fill="none" />
        {FLOWERS.map(([x, y, r], i) => (
          <g key={i}>
            <circle cx={x} cy={y} r={r} fill={i % 2 ? "#d8456b" : "#b92f57"} />
            <circle cx={x - r * 0.3} cy={y - r * 0.3} r={r * 0.4} fill="#f07c9b" />
          </g>
        ))}

        {/* bicycle */}
        <g fill="none" stroke="#14261e" strokeWidth="6">
          <circle cx="126" cy="572" r="44" />
          <circle cx="268" cy="572" r="44" />
          <path d="M126 572L162 506H240L268 572M162 506L196 572L240 506M126 572H196M152 488L162 506M230 478L240 506M214 474H246" strokeLinejoin="round" />
        </g>
        <path d="M134 482H174V491H134Z" fill="#5d321f" />
        <path d="M240 484H298L288 522H250Z" fill="#b97b3c" />
        <path d="M244 496H294M248 509H291" stroke="#7d4d1e" strokeWidth="3" />
      </svg>
    </button>
  );
}
