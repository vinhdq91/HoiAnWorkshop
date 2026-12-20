import { useTranslations } from "next-intl";
import { Wordmark } from "./Brand";

export function Footer() {
  const t = useTranslations();
  return (
    <footer>
      <div className="in">
        <Wordmark />
        <ul>
          <li><a href="#magnet">{t("nav.magnets")}</a></li>
          <li><a href="#kinusaiga">{t("hero.kinusaiga")}</a></li>
          <li><a href="#stories">{t("nav.stories")}</a></li>
          <li><a href="#book">{t("hero.bookTile")}</a></li>
        </ul>
        <p className="note">{t("footer.note")}</p>
      </div>
    </footer>
  );
}
