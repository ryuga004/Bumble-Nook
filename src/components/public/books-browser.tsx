"use client";

import { Check, LayoutGrid } from "lucide-react";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { Link } from "@/i18n/navigation";
import type { CategoryWithCountDto, ListingCardDto, Paginated } from "@/lib/api-types";
import { usePublicDispatch, usePublicSelector } from "@/store/hooks";
import { useGetListingsQuery } from "@/store/public-api";
import { setFilterKey, setPage } from "@/store/slices/listing-filters-slice";
import { BookCard, BookCardSkeleton, bookGridClass } from "./book-card";
import { BOOKS_PAGE_SIZE } from "./constants";
import { EmptyState } from "./empty-state";
import { pillClass } from "./pill";
import { SearchField } from "./search-field";

const FEATURED_CHIPS = 8;

type Filters = { category: string | null; q: string };

const listingArgs = ({ category, q }: Filters, page: number) => ({
  type: "book" as const,
  category: category ?? undefined,
  q: q || undefined,
  page,
  limit: BOOKS_PAGE_SIZE,
});

const filterKey = ({ category, q }: Filters) => `${category ?? ""}|${q.toLowerCase()}`;

export function booksHref({ category, q }: Filters) {
  const params = new URLSearchParams();
  if (category) params.set("category", category);
  if (q) params.set("q", q);
  const search = params.toString();
  return search ? `/books?${search}` : "/books";
}

function SkeletonItems({ count }: { count: number }) {
  return Array.from({ length: count }, (_, i) => (
    <li key={`skeleton-${i}`} aria-hidden="true">
      <BookCardSkeleton />
    </li>
  ));
}

function ExtraPage({ filters, page }: { filters: Filters; page: number }) {
  const { data } = useGetListingsQuery(listingArgs(filters, page));
  if (!data) return <SkeletonItems count={4} />;
  return data.items.map((book) => (
    <li key={book.id} className="min-w-0 animate-rise">
      <BookCard book={book} headingLevel="h2" />
    </li>
  ));
}

export function BooksBrowser({
  categories,
  initialFilters,
  initialData,
}: {
  categories: CategoryWithCountDto[];
  initialFilters: Filters;
  initialData: Paginated<ListingCardDto>;
}) {
  const t = useTranslations("Books");
  const dispatch = usePublicDispatch();
  const params = useSearchParams();
  const param = params.get("category");
  const category = categories.some((c) => c.slug === param) ? param : null;
  const q = (params.get("q") ?? "").trim().slice(0, 100);
  const filters: Filters = { category, q };
  const key = filterKey(filters);

  const [text, setText] = useState(q);
  const typed = useDebouncedValue(text.trim(), 350);
  const lastTyped = useRef(typed);
  const [seenQ, setSeenQ] = useState(q);
  if (seenQ !== q) {
    setSeenQ(q);
    if (q !== typed) setText(q);
  }

  useEffect(() => {
    if (typed === lastTyped.current) return;
    lastTyped.current = typed;
    if (typed !== q) window.history.replaceState(null, "", hrefWithLocale(booksHref({ category, q: typed })));
  }, [typed, q, category]);

  const stored = usePublicSelector((state) => state.listingFilters);
  const page = stored.key === key ? stored.page : 1;

  useEffect(() => {
    dispatch(setFilterKey(key));
  }, [key, dispatch]);

  const isInitial = key === filterKey(initialFilters);
  const first = useGetListingsQuery(listingArgs(filters, 1), { skip: isInitial });
  const last = useGetListingsQuery(listingArgs(filters, page), { skip: page === 1 });

  const data = isInitial ? initialData : (first.currentData ?? null);
  const pending = !isInitial && !first.currentData && !first.isError;
  const failed = (!isInitial && !first.currentData && first.isError) || (page > 1 && last.isError);
  const loadingMore = page > 1 && last.isFetching;
  const total = data?.total ?? 0;
  const shown = Math.min(page * BOOKS_PAGE_SIZE, total);
  const hasMore = !!data && shown < total;

  function navigate(event: MouseEvent<HTMLAnchorElement>) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    window.history.replaceState(null, "", event.currentTarget.getAttribute("href"));
  }

  function clearSearch() {
    setText("");
    window.history.replaceState(null, "", hrefWithLocale(booksHref({ category, q: "" })));
  }

  const featured = categories.slice(0, FEATURED_CHIPS);
  const selected = categories.find((c) => c.slug === category);
  const chips = selected && !featured.includes(selected) ? [...featured, selected] : featured;
  const selectedName = selected?.name;

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between md:gap-6">
        <SearchField
          value={text}
          onChange={setText}
          label={t("searchLabel")}
          placeholder={t("searchPlaceholder")}
          clearLabel={t("clearSearch")}
          className="w-full md:max-w-md"
        />
        {categories.length > FEATURED_CHIPS && (
          <Link
            href="/categories"
            className="inline-flex min-h-12 shrink-0 items-center gap-2 self-start rounded-full px-2 text-label-lg hover:underline md:self-auto md:px-4"
          >
            <LayoutGrid className="size-5" aria-hidden="true" />
            {t("allCategories", { count: categories.length })}
          </Link>
        )}
      </div>

      {categories.length > 0 && (
        <div className="relative -mx-4 md:mx-0">
          <ul
            className="scrollbar-none flex snap-x scroll-px-4 gap-2 overflow-x-auto px-4 pb-1 md:flex-wrap md:overflow-visible md:px-0"
            aria-label={t("filterLabel")}
          >
            {[{ slug: null, name: t("all"), bookCount: null }, ...chips].map(({ slug, name, bookCount }) => {
              const active = slug === category;
              return (
                <li key={slug ?? "all"} className="shrink-0 snap-start">
                  <Link
                    href={booksHref({ category: slug, q })}
                    prefetch={false}
                    scroll={false}
                    onClick={navigate}
                    aria-current={active ? "true" : undefined}
                    className={`inline-flex min-h-11 max-w-[16rem] items-center justify-center gap-1.5 rounded-full border px-4 py-2 text-label-lg transition-[background-color,border-color,transform] duration-150 active:scale-95 md:px-5 ${active ? "border-navy bg-navy text-surface-bright" : "border-outline-variant bg-surface-container hover:bg-surface-container-high"}`}
                  >
                    {active && <Check className="size-4 shrink-0" aria-hidden="true" />}
                    <span className="truncate">{name}</span>
                    {bookCount !== null && (
                      <span className={`text-label-md tabular-nums ${active ? "opacity-80" : "text-on-surface-variant"}`}>
                        {bookCount}
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
          <span
            className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-linear-to-l from-surface to-transparent md:hidden"
            aria-hidden="true"
          />
        </div>
      )}

      <p className="min-h-6 text-label-lg text-on-surface-variant" role="status" aria-live="polite">
        {pending
          ? t("loading")
          : data && total > 0
            ? q
              ? t("resultsFor", { count: total, query: q })
              : t("count", { count: total })
            : ""}
      </p>

      {failed && (
        <div className="flex flex-wrap items-center gap-4 rounded-xl border border-outline-variant bg-surface-bright p-4" role="alert">
          <p className="text-body-md">{t("error")}</p>
          <button type="button" className={pillClass("secondary")} onClick={() => (data ? last : first).refetch()}>
            {t("retry")}
          </button>
        </div>
      )}

      {pending ? (
        <ul className={bookGridClass} aria-busy="true">
          <SkeletonItems count={8} />
        </ul>
      ) : data && total === 0 ? (
        q ? (
          <EmptyState title={t("noMatchTitle", { query: q })} text={t("noMatchText")}>
            <div className="flex flex-wrap justify-center gap-2">
              <button type="button" onClick={clearSearch} className={pillClass("secondary")}>
                {t("clearSearch")}
              </button>
              {category && (
                <Link href={booksHref({ category: null, q })} scroll={false} onClick={navigate} className={pillClass("secondary")}>
                  {t("searchEverywhere")}
                </Link>
              )}
            </div>
          </EmptyState>
        ) : category ? (
          <EmptyState title={t("emptyTitle")} text={selectedName ? t("emptyCategory", { category: selectedName }) : undefined}>
            <Link href="/books" scroll={false} onClick={navigate} className={pillClass("secondary")}>
              {t("reset")}
            </Link>
          </EmptyState>
        ) : (
          <EmptyState title={t("emptyShelfTitle")} text={t("emptyShelfText")} />
        )
      ) : data ? (
        <ul className={bookGridClass} aria-busy={loadingMore}>
          {data.items.map((book, i) => (
            <li key={book.id} className="min-w-0">
              <BookCard book={book} headingLevel="h2" priority={isInitial && i < 2} />
            </li>
          ))}
          {Array.from({ length: page - 1 }, (_, i) => (
            <ExtraPage key={`${key}-${i + 2}`} filters={filters} page={i + 2} />
          ))}
        </ul>
      ) : null}

      {data && total > BOOKS_PAGE_SIZE && (
        <div className="flex flex-col items-center gap-3 pt-2">
          <p className="text-label-md text-on-surface-variant">{t("showing", { shown, total })}</p>
          <div className="h-1.5 w-48 overflow-hidden rounded-full bg-surface-container-high" aria-hidden="true">
            <div className="h-full rounded-full bg-navy transition-[width] duration-300" style={{ width: `${(shown / total) * 100}%` }} />
          </div>
          {hasMore && (
            <button
              type="button"
              className={`disabled:opacity-60 ${pillClass("secondary")}`}
              disabled={loadingMore || failed}
              onClick={() => dispatch(setPage({ key, page: page + 1 }))}
            >
              {loadingMore ? t("loading") : t("loadMore")}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function hrefWithLocale(href: string) {
  const prefix = window.location.pathname.replace(/\/books(\/.*)?$/, "");
  return `${prefix}${href}`;
}
