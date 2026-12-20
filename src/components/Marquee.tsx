import { useTranslations } from "next-intl";
import { LanternIcon } from "./Brand";

export function Marquee() {
  const t = useTranslations();
  const words = [t("nav.magnets"), t("nav.kinusaiga"), t("marquee.handmade"), t("marquee.oldTown")];
  return (
    <div className="mq" aria-hidden="true">
      <div>
        {[0, 1, 2, 3].flatMap((copy) =>
          words.map((word) => (
            <span key={copy + word}>
              {word}
              <LanternIcon />
            </span>
          )),
        )}
      </div>
    </div>
  );
}
