import type { ReactNode } from "react";
import { PIECES } from "@/content/kinusaiga";

type FabricProps = { id: string; colour: string; w: number; h: number; children: ReactNode };

function Fabric({ id, colour, w, h, children }: FabricProps) {
  return (
    <pattern id={`f-${id}`} width={w} height={h} patternUnits="userSpaceOnUse">
      <path d={`M0 0H${w}V${h}H0Z`} fill={`var(--${colour})`} />
      {children}
    </pattern>
  );
}

const Thread = ({ d, width = 1.5, colour = "#fff5" }: { d: string; width?: number; colour?: string }) => (
  <path d={d} fill="none" stroke={colour} strokeWidth={width} />
);

const WAVE =
  "M0 12a12 12 0 0 1 24 0M5 12a7 7 0 0 1 14 0M-12 24a12 12 0 0 1 24 0M12 24a12 12 0 0 1 24 0M-7 24a7 7 0 0 1 14 0M17 24a7 7 0 0 1 14 0";

/** Fabric patterns shared by every Kinusaiga picture on the page. Render once. */
export function FabricDefs() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
      <defs>
        <Fabric id="s1" colour="sky1" w={26} h={26}>
          <circle cx="7" cy="7" r="2.5" fill="#fff6" />
          <circle cx="20" cy="20" r="2.5" fill="#fff6" />
        </Fabric>
        <Fabric id="s2" colour="sky2" w={28} h={28}>
          <Thread d="M0 14L14 0L28 14L14 28ZM14 0V28M0 14H28" />
        </Fabric>
        <Fabric id="sun" colour="sun" w={14} h={14}>
          <Thread d="M0 14L14 0" width={2} colour="#e5a31b66" />
        </Fabric>
        <Fabric id="roof" colour="roof" w={18} h={12}>
          <Thread d="M0 0q9 12 18 0" width={2} colour="#fff4" />
        </Fabric>
        <Fabric id="wall" colour="wall" w={16} h={16}>
          <Thread d="M0 8H16M8 0V16" width={2} colour="#f9c77766" />
        </Fabric>
        <Fabric id="house" colour="house" w={20} h={20}>
          <path d="M10 4l3 6-3 6-3-6z" fill="#fff6" />
        </Fabric>
        <Fabric id="w1" colour="wat1" w={24} h={24}>
          <Thread d={WAVE} />
        </Fabric>
        <Fabric id="w2" colour="wat2" w={24} h={24}>
          <Thread d={WAVE} />
        </Fabric>
        <Fabric id="boat" colour="boat" w={10} h={10}>
          <Thread d="M0 5H10" width={2} colour="#fff3" />
        </Fabric>
        <Fabric id="lan" colour="lan" w={12} h={12}>
          <Thread d="M6 0V12" width={2} colour="#ffd27a77" />
        </Fabric>
        <Fabric id="pale" colour="pale" w={12} h={12}>
          <circle cx="6" cy="6" r="1.8" fill="#b5341f66" />
        </Fabric>
      </defs>
    </svg>
  );
}

export function KinusaigaPieces() {
  return PIECES.map(([d, fabric]) => (
    <path key={d} className="pc" d={d} fill={`url(#f-${fabric})`} />
  ));
}
