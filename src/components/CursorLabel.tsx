"use client";

import { useEffect, useRef } from "react";

/** Shows a small label beside the mouse over any element with a data-cursor text. */
export function CursorLabel() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!matchMedia("(hover:hover) and (pointer:fine)").matches) return;
    const move = (e: PointerEvent) => {
      const label = ref.current;
      if (!label) return;
      const target = e.target instanceof Element ? e.target.closest<HTMLElement>("[data-cursor]") : null;
      label.style.opacity = target ? "1" : "0";
      if (!target) return;
      label.textContent = target.dataset.cursor ?? "";
      label.style.transform = `translate(${Math.min(e.clientX, innerWidth - 150)}px,${e.clientY}px)`;
    };
    addEventListener("pointermove", move, { passive: true });
    return () => removeEventListener("pointermove", move);
  }, []);

  return <div className="cur" ref={ref} aria-hidden="true" />;
}
