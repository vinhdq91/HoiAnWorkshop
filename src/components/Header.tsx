import { useTranslations } from "next-intl";
import { Mark } from "./Brand";
import { LanguageSwitch } from "./LanguageSwitch";

export function Header() {
  const t = useTranslations("nav");
  return (
    <header>
      <div className="in">
        <a className="home" href="#top" aria-label="Hoi An workshop">
          <Mark />
        </a>
        <nav>
          <a href="#magnet">{t("magnets")}</a>
          <a href="#kinusaiga">{t("kinusaiga")}</a>
          <a href="#stories">{t("stories")}</a>
        </nav>
        <LanguageSwitch />
        <a className="btn red" href="#book">
          {t("book")}
        </a>
      </div>
    </header>
  );
}
