"use client";

import { useLocale } from "next-intl";
import { useLayoutEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/motion";
import { Mark } from "./Brand";

const timing: KeyframeAnimationOptions = {
  duration: 380,
  easing: "cubic-bezier(.7,0,.2,1)",
  fill: "both",
};

// Kept outside React: the page is rebuilt while the panel covers the screen.
const wipe: { panel: HTMLDivElement | null; covering: boolean } = { panel: null, covering: false };

/** Slides the mustard panel over the page. LanguageWipe takes it away in the new language. */
export async function coverScreen() {
  if (!wipe.panel || prefersReducedMotion()) return;
  wipe.covering = true;
  wipe.panel.style.visibility = "visible";
  await wipe.panel.animate({ transform: ["translateX(-101%)", "none"] }, timing).finished;
}

export function LanguageWipe() {
  const locale = useLocale();
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const panel = ref.current;
    wipe.panel = panel;
    if (!panel || !wipe.covering) return;
    wipe.covering = false;
    panel.style.visibility = "visible";
    const out = panel.animate({ transform: ["none", "translateX(101%)"] }, { ...timing, delay: 120 });
    out.onfinish = () => {
      panel.style.visibility = "";
    };
  }, [locale]);

  return (
    <div className="wipe" ref={ref} aria-hidden="true">
      <Mark />
    </div>
  );
}
