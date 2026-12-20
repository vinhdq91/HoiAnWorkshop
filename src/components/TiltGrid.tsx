"use client";

import type { PointerEvent, ReactNode } from "react";
import { prefersReducedMotion } from "@/lib/motion";

const reset = (root: HTMLElement, except?: Element | null) =>
  root.querySelectorAll<HTMLElement>(".tile").forEach((tile) => {
    if (tile === except) return;
    tile.style.removeProperty("--rx");
    tile.style.removeProperty("--ry");
  });

/** Tilts whichever .tile the mouse is over. */
export function TiltGrid({ className, children }: { className: string; children: ReactNode }) {
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || prefersReducedMotion()) return;
    const tile = (e.target as Element).closest<HTMLElement>(".tile");
    reset(e.currentTarget, tile);
    if (!tile) return;
    const box = tile.getBoundingClientRect();
    tile.style.setProperty("--ry", `${((e.clientX - box.left) / box.width - 0.5) * 7}deg`);
    tile.style.setProperty("--rx", `${(0.5 - (e.clientY - box.top) / box.height) * 7}deg`);
  };

  return (
    <div className={className} onPointerMove={move} onPointerLeave={(e) => reset(e.currentTarget)}>
      {children}
    </div>
  );
}
