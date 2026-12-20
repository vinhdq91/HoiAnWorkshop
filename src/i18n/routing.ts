import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["vi", "en"],
  defaultLocale: "vi",
  // Vietnamese lives at "/", English at "/en".
  localePrefix: "as-needed",
  // Always open in Vietnamese, whatever the browser language is.
  localeDetection: false,
});

export type Locale = (typeof routing.locales)[number];
