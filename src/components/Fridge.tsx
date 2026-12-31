"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState, type ChangeEvent, type ReactNode } from "react";
import type { FridgeWorld } from "@/lib/fridge-world";

const PHOTOS = ["lantern", "bridge", "bike", "boat", "bowl", "street", "coffee"] as const;
const LETTERS = [
  ["H", "#e5a31b"],
  ["Ộ", "#f5ecda"],
  ["I", "#ef6a4a"],
  ["A", "#7cc4b4"],
  ["N", "#e5a31b"],
];
const MAX_UPLOADS = 6;

/** `top` is shown above the title, inside the magnet section. */
export function Fridge({ top }: { top?: ReactNode }) {
  const t = useTranslations("fridge");
  const door = useRef<HTMLDivElement>(null);
  const world = useRef<FridgeWorld | null>(null);
  const [uploads, setUploads] = useState<string[]>([]);
  const [falling, setFalling] = useState(false);
  const [message, setMessage] = useState<"added" | "full" | "failed" | null>(null);

  // The physics code is downloaded separately, after the page itself.
  useEffect(() => {
    let cancelled = false;
    import("@/lib/fridge-world").then(({ FridgeWorld }) => {
      if (!cancelled && door.current) world.current = new FridgeWorld(door.current);
    });
    return () => {
      cancelled = true;
      world.current?.destroy();
      world.current = null;
    };
  }, []);

  useEffect(() => {
    world.current?.sync();
  }, [uploads]);

  const addPhoto = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (uploads.length >= MAX_UPLOADS) return setMessage("full");
    const url = URL.createObjectURL(file);
    const photo = new window.Image();
    photo.src = url;
    try {
      await photo.decode();
      setUploads((list) => [...list, url]);
      setMessage("added");
    } catch {
      URL.revokeObjectURL(url);
      setMessage("failed");
    }
  };

  const setMagnetism = (on: boolean) => {
    setFalling(!on);
    if (on) world.current?.tidy();
    else world.current?.drop();
  };

  return (
    <section className="band mag" id="magnet">
      <div className="in">
        {top}
        <div className="head">
          <h2>{t("title")}</h2>
          <div>
            <p>{t("text")}</p>
            <div className="acts">
              <input type="file" id="photo" accept="image/*" onChange={addPhoto} />
              <label className="btn red" htmlFor="photo">{t("add")}</label>
              <button className="dk" onClick={() => setMagnetism(falling)}>{falling ? t("on") : t("off")}</button>
              <button className="ol" onClick={() => setMagnetism(true)}>{t("tidy")}</button>
            </div>
            <p className="note" role="status">{message && t(message)}</p>
          </div>
        </div>
        {/* FridgeWorld finds the .mg elements and moves them. */}
        <div className="door" ref={door}>
          {PHOTOS.map((art, i) => (
            <button key={art} className="mg" data-kind="photo" data-index={i} data-cursor={t("cursor")} aria-label={t(`art.${art}`)}>
              <span>
                <span className="ph">
                  <Image src={`/art/${art}.svg`} alt="" width={200} height={200} draggable={false} />
                </span>
              </span>
            </button>
          ))}
          {LETTERS.map(([letter, colour], i) => (
            <button key={i} className="mg" data-kind="letter" data-index={i} data-cursor={t("cursor")} aria-label={`${t("letter")} ${letter}`}>
              <span>
                <span className="lt block" style={{ color: colour }}>{letter}</span>
              </span>
            </button>
          ))}
          {uploads.map((url, i) => (
            <button key={url} className="mg" data-kind="upload" data-index={i} data-cursor={t("cursor")} aria-label={t("yours")}>
              <span>
                <span className="ph">
                  {/* A photo on the visitor's own device, which next/image cannot load. */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={url} alt="" draggable={false} />
                </span>
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}