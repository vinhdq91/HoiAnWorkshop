"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { FABRIC_SETS, PIECES } from "@/content/kinusaiga";
import { prefersReducedMotion } from "@/lib/motion";
import { KinusaigaPieces } from "./FabricDefs";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** The first pieces (the sky) are already in place when the board appears. */
const ALREADY_PLACED = 6;
const STEPS = [
  ["carve", "carveText"],
  ["choose", "chooseText"],
  ["tuck", "tuckText"],
] as const;

/** Repeatable "random" number from 0 to 1. */
const scatter = (n: number) => {
  const v = Math.sin(n * 91.7) * 43758.5;
  return v - Math.floor(v);
};

// Remembered while the page is rebuilt in the other language.
const remembered = { set: 0 };

export function Kinusaiga() {
  const t = useTranslations("kinusaiga");
  const section = useRef<HTMLElement>(null);
  const board = useRef<HTMLDivElement>(null);
  const [set, setSet] = useState(remembered.set);
  const [step, setStep] = useState(-1);

  useEffect(() => {
    remembered.set = set;
    const root = document.documentElement.style;
    const colours = Object.entries(FABRIC_SETS[set].colours);
    colours.forEach(([name, value]) => root.setProperty(`--${name}`, value));
    return () => colours.forEach(([name]) => root.removeProperty(`--${name}`));
  }, [set]);

  useGSAP(
    () => {
      const build = (trigger: ScrollTrigger.Vars, spreadX: number, spreadY: number) => {
        const timeline = gsap.timeline({
          scrollTrigger: {
            ...trigger,
            scrub: 0.6,
            onUpdate: (self) => setStep(Math.min(2, Math.floor(self.progress * 3))),
          },
        });
        const pieces = gsap.utils.toArray<SVGPathElement>(".pc", board.current).slice(ALREADY_PLACED);
        pieces.forEach((piece, i) =>
          timeline.from(
            piece,
            {
              x: (scatter(i) - 0.5) * spreadX,
              y: (scatter(i + 50) - 0.5) * spreadY,
              rotation: (scatter(i + 99) - 0.5) * 200,
              transformOrigin: "50% 50%",
              duration: 1,
              ease: "power2.inOut",
            },
            i * 0.16,
          ),
        );
        timeline.to({}, { duration: 0.8 });
      };

      // Keep the first query in step with the sticky rule in kinusaiga.css.
      const media = gsap.matchMedia();
      media.add("(min-width:900px) and (min-height:640px) and (prefers-reduced-motion:no-preference)", () =>
        build({ trigger: section.current, start: "top 40%", end: "bottom bottom" }, 620, 520),
      );
      media.add(
        "(max-width:899px) and (prefers-reduced-motion:no-preference), (max-height:639px) and (prefers-reduced-motion:no-preference)",
        () => build({ trigger: board.current, start: "top 95%", end: "center 45%" }, 420, 300),
      );
    },
    { scope: section },
  );

  const choose = (i: number) => {
    setSet(i);
    if (prefersReducedMotion()) return;
    gsap.fromTo(
      board.current,
      { rotation: -1.5 },
      { rotation: 0, duration: 0.8, ease: "elastic.out(1.4,.4)", overwrite: true },
    );
  };

  return (
    <section className="band kin" id="kinusaiga" ref={section}>
      <div className="in">
        <div className="kg">
          <div>
            <h2>{t("title")}</h2>
            <ol className="steps">
              {STEPS.map(([title, text], i) => (
                <li key={title} className={i === step ? "on" : undefined}>
                  <h3>{t(title)}</h3>
                  <p>{t(text)}</p>
                </li>
              ))}
            </ol>
            <p className="font-semibold">{t("fabrics")}</p>
            <div className="sets">
              {FABRIC_SETS.map(({ name }, i) => (
                <button key={name} aria-pressed={i === set} onClick={() => choose(i)}>
                  {t(name)}
                </button>
              ))}
            </div>
            <a className="btn red" href="#book">
              {t("cta")}
            </a>
          </div>
          <div id="board" ref={board}>
            <svg viewBox="-24 -24 648 508" role="img" aria-label={t("picture")}>
              <rect x="-24" y="-24" width="648" height="508" rx="18" fill="#8d6a41" />
              <path d="M0 0H600V460H0Z" fill="#d9bd8c" />
              {PIECES.map(([d]) => (
                <path key={d} className="gr" d={d} />
              ))}
              <KinusaigaPieces />
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}
