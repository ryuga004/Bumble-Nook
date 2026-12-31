"use client";

import { ArrowRight } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useDeferredValue, useMemo, useState } from "react";
import { Link } from "@/i18n/navigation";
import type { CategoryWithCountDto } from "@/lib/api-types";
import { EmptyState } from "./empty-state";
import { pillClass } from "./pill";
import { SearchField } from "./search-field";

const GROUP_FROM = 24;

const fold = (text: string) => text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLocaleLowerCase();

function CategoryLink({ category }: { category: CategoryWithCountDto }) {
  const t = useTranslations("Books");
  return (
    <Link
      href={`/books?category=${category.slug}`}
      className="book-card group flex min-h-16 min-w-0 items-center justify-between gap-3 rounded-xl border border-outline-variant bg-surface-bright px-4 py-3 shadow-card hover:bg-surface-container-low"
    >
      <span className="flex min-w-0 flex-col">
        <span className="line-clamp-2 font-heading text-title-md font-semibold wrap-anywhere">{category.name}</span>
        <span className="text-label-md text-on-surface-variant">{t("count", { count: category.bookCount })}</span>
      </span>
      <ArrowRight
        className="size-5 shrink-0 transition-transform duration-200 motion-safe:group-hover:translate-x-1"
        aria-hidden="true"
      />
    </Link>
  );
}

export function CategoryDirectory({ categories }: { categories: CategoryWithCountDto[] }) {
  const t = useTranslations("Directory");
  const locale = useLocale();
  const [text, setText] = useState("");
  const query = fold(useDeferredValue(text).trim());

  const sorted = useMemo(
    () => [...categories].sort((a, b) => a.name.localeCompare(b.name, locale, { sensitivity: "base" })),
    [categories, locale],
  );
  const matches = query ? sorted.filter((c) => fold(c.name).includes(query)) : sorted;

  const groups = useMemo(() => {
    const map = new Map<string, CategoryWithCountDto[]>();
    for (const c of matches) {
      const first = fold(c.name).charAt(0).toLocaleUpperCase(locale);
      const letter = /\p{L}/u.test(first) ? first : "#";
      map.set(letter, [...(map.get(letter) ?? []), c]);
    }
    return [...map.entries()];
  }, [matches, locale]);

  const grouped = !query && categories.length >= GROUP_FROM;

  if (categories.length === 0) return <EmptyState title={t("emptyTitle")} text={t("emptyText")} />;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <SearchField
          value={text}
          onChange={setText}
          label={t("searchLabel")}
          placeholder={t("searchPlaceholder")}
          clearLabel={t("clear")}
          className="w-full md:max-w-md"
        />
        <p className="text-label-lg text-on-surface-variant" role="status" aria-live="polite">
          {t("count", { count: matches.length })}
        </p>
      </div>

      {grouped && groups.length > 1 && (
        <nav aria-label={t("jump")} className="scrollbar-none -mx-4 overflow-x-auto px-4 md:mx-0 md:px-0">
          <ul className="flex gap-1 md:flex-wrap">
            {groups.map(([letter]) => (
              <li key={letter}>
                <a
                  href={`#letter-${letter}`}
                  className="inline-flex size-11 items-center justify-center rounded-full text-label-lg hover:bg-surface-container"
                >
                  {letter}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}

      {matches.length === 0 ? (
        <EmptyState title={t("noMatchTitle", { query: text.trim() })} text={t("noMatchText")}>
          <button type="button" onClick={() => setText("")} className={pillClass("secondary")}>
            {t("clear")}
          </button>
        </EmptyState>
      ) : grouped ? (
        <div className="flex flex-col gap-6">
          {groups.map(([letter, items]) => (
            <section key={letter} id={`letter-${letter}`} aria-labelledby={`heading-${letter}`} className="scroll-mt-4">
              <h2 id={`heading-${letter}`} className="mb-2 font-heading text-headline-sm">
                {letter}
              </h2>
              <ul className="grid grid-cols-1 gap-2 min-[480px]:grid-cols-2 md:gap-3 lg:grid-cols-3">
                {items.map((c) => (
                  <li key={c.id} className="min-w-0">
                    <CategoryLink category={c} />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-2 min-[480px]:grid-cols-2 md:gap-3 lg:grid-cols-3">
          {matches.map((c) => (
            <li key={c.id} className="min-w-0">
              <CategoryLink category={c} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
