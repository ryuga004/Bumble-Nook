import type { MetadataRoute } from "next";
import { getPathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { siteUrl } from "@/lib/seo";
import { listPublished } from "@/server/listings";

export const dynamic = "force-dynamic";

const PAGES = ["/", "/books", "/categories", "/about"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const site = siteUrl();
  const url = (href: string, locale: (typeof routing.locales)[number]) => `${site}${getPathname({ href, locale })}`;
  const entry = (href: string, lastModified?: string) => ({
    url: url(href, routing.defaultLocale),
    lastModified,
    alternates: { languages: Object.fromEntries(routing.locales.map((l) => [l, url(href, l)])) },
  });
  const { items } = await listPublished({ type: "book", page: 1, limit: 50000 });
  return [
    ...PAGES.map((href) => entry(href)),
    ...items.map((book) => entry(`/books/${book.slug}`, book.publishedAt ?? undefined)),
  ];
}
