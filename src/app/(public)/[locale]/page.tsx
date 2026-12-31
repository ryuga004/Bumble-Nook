import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { ArchFrame } from "@/components/public/arch-frame";
import { BookGrid } from "@/components/public/book-card";
import { SampleActions } from "@/components/public/sample-actions";
import { CategoryTiles } from "@/components/public/category-tiles";
import { CoverImage } from "@/components/public/cover-image";
import { PillLink } from "@/components/public/pill";
import { containerClass, Section } from "@/components/public/section";
import { Link } from "@/i18n/navigation";
import { pageMetadata } from "@/lib/seo";
import { getHome, listPublicCategories } from "@/server/listings";

export const dynamic = "force-dynamic";

const ARCH_TONES = ["bg-surface-container", "bg-learning-sage", "bg-surface-container"];

const HOME_CATEGORIES = 6;

export async function generateMetadata(): Promise<Metadata> {
  const [locale, t] = await Promise.all([getLocale(), getTranslations("Home")]);
  const meta = pageMetadata({ href: "/", locale, title: t("metaTitle"), description: t("metaDescription") });
  return { ...meta, title: { absolute: t("metaTitle") } };
}

export default async function HomePage() {
  const t = await getTranslations("Home");
  const [{ newest, freeSample }, categories] = await Promise.all([getHome(), listPublicCategories()]);
  const heroBooks = newest.filter((book) => book.cover).slice(0, 3);

  return (
    <div className="flex flex-col gap-8 pb-8 md:gap-16 md:pb-16">
      <section className={`grid items-center gap-8 pt-8 md:pt-12 lg:grid-cols-12 ${containerClass}`}>
        <div className="flex flex-col items-center gap-4 text-center md:gap-6 lg:col-span-5 lg:items-start lg:text-left">
          <h1 className="animate-rise font-heading text-display-lg-mobile text-balance md:text-display-lg">{t("title")}</h1>
          <p className="max-w-prose text-body-md text-pretty text-on-surface-variant md:text-body-lg">{t("subtitle")}</p>
          <PillLink href="/books">{t("cta")}</PillLink>
        </div>
        {heroBooks.length > 0 && (
          <ul className="grid grid-cols-3 items-end gap-2 md:gap-6 lg:col-span-7">
            {heroBooks.map((book, i) => (
              <li key={book.id}>
                <Link href={`/books/${book.slug}`} className="group block rounded-t-full rounded-b-xl">
                  <ArchFrame className={ARCH_TONES[i]}>
                    <CoverImage
                      media={book.cover}
                      alt={book.title}
                      sizes="(min-width: 1024px) 220px, 30vw"
                      priority={i === 1}
                      eager
                      className="object-cover transition-transform duration-[250ms] ease-image motion-safe:group-hover:scale-[1.04]"
                    />
                  </ArchFrame>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      {categories.length > 0 && (
        <Section
          title={t("browse")}
          action={
            categories.length > HOME_CATEGORIES && (
              <Link href="/categories" className="inline-flex min-h-12 items-center gap-1 rounded-full px-2 text-label-lg hover:underline md:px-4">
                {t("allCategories", { count: categories.length })}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            )
          }
        >
          <CategoryTiles categories={categories.slice(0, HOME_CATEGORIES)} />
        </Section>
      )}

      {newest.length > 0 && (
        <Section
          title={t("newBooks")}
          action={
            <Link href="/books" className="inline-flex min-h-12 items-center gap-1 rounded-full px-2 text-label-lg hover:underline md:px-4">
              {t("allBooks")}
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          }
        >
          <BookGrid books={newest} />
        </Section>
      )}

      {freeSample && (
        <section className={containerClass}>
          <div className="grid items-center gap-4 rounded-2xl bg-surface-container p-6 md:grid-cols-12 md:gap-12 md:p-12">
            <div className="flex justify-center md:col-span-4">
              <ArchFrame className="max-w-48 bg-surface-bright md:max-w-60">
                <CoverImage media={freeSample.cover} alt={freeSample.title} sizes="240px" />
              </ArchFrame>
            </div>
            <div className="flex flex-col items-center gap-4 text-center md:col-span-8 md:items-start md:text-left">
              <p className="rounded-full bg-coral px-3 py-1 text-label-md">{t("sampleBadge")}</p>
              <h2 className="font-heading text-headline-lg-mobile text-balance md:text-headline-lg">{t("sampleTitle")}</h2>
              <p className="max-w-prose text-body-md text-pretty text-on-surface-variant md:text-body-lg">
                {t("sampleText", { title: freeSample.title })}
              </p>
              <SampleActions file={freeSample.samplePdf} title={freeSample.title} />
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
