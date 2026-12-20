import type { CSSProperties } from "react";

type LanternProps = { x?: number; y?: number; scale?: number; colour?: string; sway?: boolean };

/** One silk lantern, for use inside an <svg>. */
export function Lantern({ x = 0, y = 0, scale = 1, colour = "#d2452b", sway }: LanternProps) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <g className={sway ? "sw" : undefined}>
        <path d="M0-34V-20M0 24V46" stroke="#e9b23c" strokeWidth="2.5" />
        <ellipse rx="25" ry="21" fill={colour} />
        <path d="M0-21C30-21 30 21 0 21C14 10 14-10 0-21" fill="#0003" />
        <path d="M0-21C-14-10-14 10 0 21M0-21V21" stroke="#fff5" strokeWidth="1.5" fill="none" />
        <path d="M-9-23H9V-18H-9ZM-9 18H9V23H-9Z" fill="#e9b23c" />
        <path d="M-4 30H4L3 46H-3Z" fill="#e9b23c" />
      </g>
    </g>
  );
}

export function LanternIcon() {
  return (
    <svg viewBox="-27 -36 54 84" aria-hidden="true">
      <Lantern />
    </svg>
  );
}

const STROKES: [d: string, width: number][] = [
  ["M100 26V10", 10],
  ["M78 32H122", 12],
  ["M60 58C40 88 40 134 60 164", 22],
  ["M140 58C160 88 160 134 140 164", 22],
  ["M48 112C82 94 118 128 152 110", 20],
  ["M78 190H122", 12],
  ["M100 196V212", 10],
];

/** The symbol: a lantern that is also an H. */
export function Mark() {
  return (
    <svg viewBox="0 0 200 220" aria-hidden="true" fill="none" stroke="currentColor" strokeLinecap="round">
      {STROKES.map(([d, width], i) => (
        <path key={d} d={d} strokeWidth={width} pathLength={1} style={{ "--n": i } as CSSProperties} />
      ))}
    </svg>
  );
}

export function Wordmark() {
  return (
    <span className="wm" role="img" aria-label="Hoi An workshop">
      H
      <i>
        <LanternIcon />
      </i>
      i An<small>workshop</small>
    </span>
  );
}
