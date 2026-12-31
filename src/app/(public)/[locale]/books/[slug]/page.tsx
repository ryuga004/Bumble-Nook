import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { cache } from "react";
import { AgeBadge } from "@/components/public/age-badge";
import { BookGrid } from "@/components/public/book-card";
import { BuyLinks, MobileBuyBar } from "@/components/public/buy-links";
import { CategoryList } from "@/components/public/category-list";
import { ExpandableText } from "@/components/public/expandable-text";
import { Gallery } from "@/components/public/gallery";
import { containerClass, Section } from "@/components/public/section";
import { VideoDialog } from "@/components/public/video-dialog";
import { getPathname, Link } from "@/i18n/navigation";
import { schemaAgeRange } from "@/lib/age";
import { pageMetadata, siteUrl } from "@/lib/seo";
import { getPublishedBySlug } from "@/server/listings";

export const dynamic = "force-dynamic";

const getBook = cache(getPublishedBySlug);

function summarize(text: string) {
  const flat = text.replace(/\s+/g, " ").trim();
  return flat.length > 160 ? `${flat.slice(0, 159).trimEnd()}…` : flat;
}

export async function generateMetadata({ params }: PageProps<"/[locale]/books/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const [book, locale] = await Promise.all([getBook(slug), getLocale()]);
  if (!book) return {};
  const description = summarize(book.description);
  const meta = pageMetadata({ href: `/books/${book.slug}`, locale, title: book.title, description });
  return {
    ...meta,
    openGraph: {
      ...meta.openGraph,
      type: "book",
      images: book.cover ? [{ url: `${siteUrl()}${book.cover.url}`, alt: book.title }] : undefined,
    },
  };
}

export default async function BookPage({ params }: PageProps<"/[locale]/books/[slug]">) {
  const { slug } = await params;
  const book = await getBook(slug);
  if (!book) notFound();
  const [locale, t] = await Promise.all([getLocale(), getTranslations("Book")]);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Book",
    name: book.title,
    description: book.description,
    image: book.images.map((image) => `${siteUrl()}${image.url}`),
    url: `${siteUrl()}${getPathname({ href: `/books/${book.slug}`, locale })}`,
    inLanguage: "en",
    typicalAgeRange: schemaAgeRange(book.ageMinMonths, book.ageMaxMonths),
    genre: book.categories.map((c) => c.name),
  };

  return (
    <div className="flex flex-col gap-8 pt-4 pb-8 md:gap-12 md:pt-8 md:pb-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <nav aria-label={t("breadcrumb")} className={containerClass}>
        <Link
          href="/books"
          className="inline-flex min-h-12 items-center gap-1 rounded-full px-2 text-label-lg hover:bg-surface-container md:px-4"
        >
          <ArrowLeft className="size-5" aria-hidden="true" />
          {t("back")}
        </Link>
      </nav>

      <article className={`grid items-start gap-6 md:grid-cols-2 md:gap-12 ${containerClass}`}>
        <Gallery images={book.images} title={book.title} />
        <div className="flex min-w-0 flex-col gap-4 md:gap-6">
          <AgeBadge min={book.ageMinMonths} max={book.ageMaxMonths} />
          <h1 className="font-heading text-headline-lg-mobile text-balance wrap-anywhere md:text-display-lg">{book.title}</h1>
          <CategoryList categories={book.categories} />
          {book.description && (
            <ExpandableText
              text={book.description}
              className="max-w-prose text-body-md text-on-surface-variant md:text-body-lg"
            />
          )}
          <BuyLinks links={book.links} samplePdf={book.samplePdf} title={book.title} />
          {book.video && (
            <section className="flex flex-col gap-2 pt-2">
              <h2 className="font-heading text-headline-md md:text-title-lg">{t("flip")}</h2>
              <VideoDialog video={book.video} title={book.title} />
            </section>
          )}
        </div>
      </article>

      {book.related.length > 0 && (
        <Section title={t("related")}>
          <BookGrid books={book.related} />
        </Section>
      )}
      {book.links[0] && <MobileBuyBar link={book.links[0]} />}
    </div>
  );
}
