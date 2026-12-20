import Image from "next/image";
import { useTranslations } from "next-intl";
import type { CSSProperties } from "react";
import { Mark, Wordmark } from "./Brand";
import { KinusaigaPieces } from "./FabricDefs";
import { TiltGrid } from "./TiltGrid";
import { WindowTile } from "./WindowTile";

/** The grid of tiles. Where each tile sits is set by grid-template-areas in hero.css. */
export function Hero() {
  const t = useTranslations("hero");
  return (
    <section className="hero">
      <TiltGrid className="in hero-grid">
        <div className="tile tile-brand">
          <Wordmark />
          <div>
            <h1>{t("title")}</h1>
            <ul>
              {(["magnets", "kinusaiga", "stories"] as const).map((key) => (
                <li key={key}>
                  <a href={key === "magnets" ? "#magnet" : `#${key}`}>
                    <span>{t(key)}</span>
                    <span aria-hidden="true">→</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <WindowTile />
        <a className="tile tile-magnets" href="#magnet">
          <span className="fan">
            {["boat", "lantern", "bridge"].map((art, i) => (
              <span key={art} style={{ "--i": i - 1 } as CSSProperties}>
                <Image src={`/art/${art}.svg`} alt="" width={200} height={200} loading="eager" />
              </span>
            ))}
          </span>
          <b className="t">{t("magnetTile")}</b>
        </a>
        <a className="tile tile-kinusaiga" href="#kinusaiga">
          <svg viewBox="0 0 600 460" aria-hidden="true">
            <KinusaigaPieces />
          </svg>
          <b className="t">Kinusaiga</b>
        </a>
        <a className="tile tile-book" href="#book">
          <Mark />
          <b className="t">{t("bookTile")}</b>
        </a>
      </TiltGrid>
    </section>
  );
}
