"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "@/lib/motion";

const FRAMES = 3;
/** Each frame flips once in this time. They take turns, so no two flip together. */
const EVERY = 3000;
/** Keep in step with the transition in showcase.css. */
const FLIP = 800;

type Frame = { faces: [number, number]; turns: number };

export function ShowcaseFrames({ photos, alt }: { photos: string[]; alt: string }) {
  const count = photos.length;
  const [frames, setFrames] = useState<Frame[]>(() =>
    Array.from({ length: FRAMES }, (_, i) => ({ faces: [i % count, (i + FRAMES) % count], turns: 0 })),
  );
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // With 3 photos or fewer there is nothing new to show.
    if (count <= FRAMES || prefersReducedMotion()) return;
    let visible = false;
    const watch = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting));
    if (box.current) watch.observe(box.current);

    // A copy that the timers own, so each step starts from the last one.
    let current: Frame[] = Array.from({ length: FRAMES }, (_, i) => ({
      faces: [i % count, (i + FRAMES) % count],
      turns: 0,
    }));
    let step = 0;
    let next = FRAMES * 2;
    const later = new Set<number>();
    const change = (i: number, frame: Frame) => {
      current = current.map((old, n) => (n === i ? frame : old));
      setFrames(current);
    };

    const timer = window.setInterval(() => {
      if (!visible || document.hidden) return;
      const i = step++ % FRAMES;
      const turns = current[i].turns + 1;
      change(i, { ...current[i], turns });

      // After the flip, put the following photo on the side that is now hidden.
      const id = window.setTimeout(() => {
        later.delete(id);
        const used = new Set(current.flatMap((f, n) => (n === i ? [f.faces[turns % 2]] : f.faces)));
        let photo = next % count;
        for (let tries = 0; tries < count && used.has(photo); tries++) photo = (photo + 1) % count;
        next = photo + 1;
        const faces: [number, number] = [...current[i].faces];
        faces[(turns + 1) % 2] = photo;
        change(i, { faces, turns });
      }, FLIP);
      later.add(id);
    }, EVERY / FRAMES);

    return () => {
      clearInterval(timer);
      later.forEach(clearTimeout);
      watch.disconnect();
    };
  }, [count]);

  return (
    <div className="show-frames" ref={box}>
      {frames.map((frame, i) => (
        <div key={i} className="show-frame">
          <div className="show-card" style={{ transform: `rotateY(${frame.turns * 180}deg)` }}>
            {frame.faces.map((photo, side) => (
              <div key={side} className="show-face" aria-hidden={frame.turns % 2 !== side}>
                <Image src={photos[photo]} alt={alt} fill sizes="(max-width: 760px) 33vw, 260px" loading="eager" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}