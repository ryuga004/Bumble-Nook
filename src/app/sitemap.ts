import type { MetadataRoute } from "next";
import { getPathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

const PAGES = ["/", "/books", "/about"] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  const site = process.env.SITE_URL ?? "http://localhost:3000";
  const url = (href: string, locale: (typeof routing.locales)[number]) =>
    `${site}${getPathname({ href, locale })}`;
  return PAGES.map((href) => ({
    url: url(href, routing.defaultLocale),
    alternates: {
      languages: Object.fromEntries(routing.locales.map((l) => [l, url(href, l)])),
    },
  }));
}
