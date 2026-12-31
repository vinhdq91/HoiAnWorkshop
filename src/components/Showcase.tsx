import { existsSync, readdirSync } from "node:fs";
import path from "node:path";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Mark } from "./Brand";
import { ShowcaseFrames } from "./ShowcaseFrames";

/** Shown until there are real photos in public/shop/photos. */
const SAMPLES = ["lantern", "bridge", "bike", "boat", "bowl", "street", "coffee"].map((n) => `/art/${n}.svg`);

/** Read while the site is built: add files, commit and push, and they appear. */
function shopFiles() {
  const shop = path.join(process.cwd(), "public", "shop");
  const folder = path.join(shop, "photos");
  const photos = existsSync(folder)
    ? readdirSync(folder)
        .filter((file) => /\.(jpe?g|png|webp|avif)$/i.test(file))
        .sort()
        .map((file) => `/shop/photos/${encodeURIComponent(file)}`)
    : [];
  return {
    photos: photos.length ? photos : SAMPLES,
    manager: existsSync(path.join(shop, "manager.png")) ? "/shop/manager.png" : null,
  };
}

/** The manager (a PNG with no background) beside three flipping photo frames. */
export function Showcase() {
  const t = useTranslations("showcase");
  const { photos, manager } = shopFiles();

  return (
    <div className="show">
      <div className="show-host">
        {manager ? (
          <Image src={manager} alt={t("manager")} fill sizes="(max-width: 760px) 100vw, 400px" />
        ) : (
          <Mark />
        )}
      </div>
      <ShowcaseFrames photos={photos} alt={t("photo")} />
    </div>
  );
}