import type { Metadata } from "next";
import { Be_Vietnam_Pro, Lemonada } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import { CursorLabel } from "@/components/CursorLabel";
import { FabricDefs } from "@/components/FabricDefs";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { LanguageWipe } from "@/components/LanguageWipe";
import { routing } from "@/i18n/routing";
import "@/styles/globals.css";
import { SpeedInsights } from "@vercel/speed-insights/next"
<SpeedInsights />

const body = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "800"],
  variable: "--font-be-vietnam",
});
const logo = Lemonada({
  subsets: ["latin", "vietnamese"],
  weight: "700",
  variable: "--font-lemonada",
});

// Only /vi and /en exist; anything else is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("meta");
  return { title: t("title"), description: t("description") };
}

export default async function RootLayout({ children }: LayoutProps<"/[locale]">) {
  return (
    <html
      lang={await getLocale()}
      className={`${body.variable} ${logo.variable}`}
      data-scroll-behavior="smooth"
    >
      <body>
        <NextIntlClientProvider>
          <FabricDefs />
          <Header />
          {children}
          <Footer />
          <LanguageWipe />
          <CursorLabel />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
