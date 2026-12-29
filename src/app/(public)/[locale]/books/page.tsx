import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { BooksBrowser } from "@/components/public/books-browser";
import { BOOKS_PAGE_SIZE } from "@/components/public/constants";
import { containerClass } from "@/components/public/section";
import { pageMetadata } from "@/lib/seo";
import { listCategories, listPublished } from "@/server/listings";

export async function generateMetadata(): Promise<Metadata> {
  const [locale, t] = await Promise.all([getLocale(), getTranslations("Books")]);
  return pageMetadata({ href: "/books", locale, title: t("title"), description: t("intro") });
}

export default async function BooksPage({ searchParams }: PageProps<"/[locale]/books">) {
  const { category } = await searchParams;
  const t = await getTranslations("Books");
  const categories = await listCategories();
  const selected = categories.find((c) => c.slug === category)?.slug ?? null;
  const initialData = await listPublished({
    type: "book",
    category: selected ?? undefined,
    page: 1,
    limit: BOOKS_PAGE_SIZE,
  });

  return (
    <div className={`flex flex-col gap-6 py-8 md:gap-8 md:pt-12 md:pb-16 ${containerClass}`}>
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-display-lg-mobile md:text-display-lg">{t("title")}</h1>
        <p className="text-body-md text-on-surface-variant md:text-body-lg">{t("intro")}</p>
      </div>
      <BooksBrowser categories={categories} initialCategory={selected} initialData={initialData} />
    </div>
  );
}
