"use client";

import { useLocale } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { coverScreen } from "./LanguageWipe";

export function LanguageSwitch() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();

  const change = async (next: Locale) => {
    if (next === locale) return;
    await coverScreen();
    router.replace(pathname, { locale: next, scroll: false });
  };

  return (
    <div className="lang">
      <button aria-label="Tiếng Việt" aria-pressed={locale === "vi"} onClick={() => change("vi")}>
        VI
      </button>
      <button aria-label="English" aria-pressed={locale === "en"} onClick={() => change("en")}>
        EN
      </button>
    </div>
  );
}
