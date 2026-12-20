"use client";

import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { useRef, useState, type KeyboardEvent } from "react";
import { STORIES, type Story } from "@/content/stories";
import { prefersReducedMotion } from "@/lib/motion";
import { LanternIcon, Mark } from "./Brand";

const LANTERNS = 7;
const CARD_STEP = 314;

export function Stories() {
  const t = useTranslations("stories");
  const hero = useTranslations("hero");
  const locale = useLocale();
  const track = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const reader = useRef<HTMLDivElement>(null);
  const [story, setStory] = useState<Story>(STORIES[0]);
  const [lit, setLit] = useState(1);

  const move = (direction: 1 | -1) =>
    track.current?.scrollBy({
      left: direction * CARD_STEP,
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });

  const onKey = (e: KeyboardEvent) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    move(e.key === "ArrowRight" ? 1 : -1);
  };

  /** Lights one more lantern as the reader moves down the story. */
  const measure = () => {
    const el = reader.current;
    if (!el) return;
    const distance = el.scrollHeight - el.clientHeight;
    const progress = distance < 4 ? 1 : el.scrollTop / distance;
    setLit(Math.floor(progress * (LANTERNS - 0.95)) + 1);
  };

  const open = (next: Story) => {
    setStory(next);
    dialog.current?.showModal();
    requestAnimationFrame(() => {
      reader.current?.scrollTo({ top: 0, behavior: "instant" });
      measure();
    });
  };
  const close = () => dialog.current?.close();

  return (
    <section className="band sto" id="stories">
      <div className="in">
        <div className="row">
          <h2>{t("title")}</h2>
          <div className="arr">
            <button className="dk" aria-label={t("previous")} onClick={() => move(-1)}>←</button>
            <button className="dk" aria-label={t("next")} onClick={() => move(1)}>→</button>
          </div>
        </div>
        <div className="car" ref={track} tabIndex={0} role="region" aria-label={t("title")} onKeyDown={onKey}>
          {STORIES.map((s) => (
            <button key={s.slug} className="post" data-cursor={t("read")} onClick={() => open(s)}>
              <span className="u">
                <Mark />
                hoianworkshop
              </span>
              <Image src={`/art/${s.art}.svg`} alt="" width={400} height={400} />
              <span className="x">
                <strong className="mb-2 block text-xl leading-tight font-extrabold">{s.title[locale]}</strong>
                <span className="line-clamp-3">{s.body[0][locale]}</span>
              </span>
            </button>
          ))}
        </div>
      </div>

      <dialog ref={dialog} aria-labelledby="story-title" onClick={(e) => e.target === e.currentTarget && close()}>
        <div className="lans">
          {Array.from({ length: LANTERNS }, (_, i) => (
            <span key={i} className={i < lit ? "lit" : undefined}>
              <LanternIcon />
            </span>
          ))}
          <button onClick={close}>{t("close")}</button>
        </div>
        <div className="rd" ref={reader} tabIndex={0} onScroll={measure}>
          <Image src={`/art/${story.art}.svg`} alt="" width={680} height={240} />
          <div>
            <h2 id="story-title">{story.title[locale]}</h2>
            {story.body.map((paragraph) => (
              <p key={paragraph.vi}>{paragraph[locale]}</p>
            ))}
            <a className="btn red" href="#book" onClick={close}>
              {hero("bookTile")}
            </a>
          </div>
        </div>
      </dialog>
    </section>
  );
}
