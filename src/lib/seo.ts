import type { Metadata } from "next";
import type { Locale } from "next-intl";
import { getPathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

export const siteUrl = () => (process.env.SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");

export function localeAlternates(href: string, locale: Locale) {
  return {
    canonical: getPathname({ href, locale }),
    languages: Object.fromEntries(routing.locales.map((l) => [l, getPathname({ href, locale: l })])),
  };
}

export function pageMetadata({
  href,
  locale,
  title,
  description,
}: {
  href: string;
  locale: Locale;
  title: string;
  description: string;
}): Metadata {
  const alternates = localeAlternates(href, locale);
  return {
    title,
    description,
    alternates,
    openGraph: {
      siteName: "Bumble Nook",
      type: "website",
      locale,
      title,
      description,
      url: alternates.canonical,
    },
  };
}
