"use client";

import { Check } from "lucide-react";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useEffect, type MouseEvent } from "react";
import { Link } from "@/i18n/navigation";
import type { CategoryDto, ListingCardDto, Paginated } from "@/lib/api-types";
import { usePublicDispatch, usePublicSelector } from "@/store/hooks";
import { useGetListingsQuery } from "@/store/public-api";
import { setCategory, setPage } from "@/store/slices/listing-filters-slice";
import { BookCard, bookGridClass } from "./book-card";
import { BOOKS_PAGE_SIZE } from "./constants";
import { EmptyState } from "./empty-state";
import { pillClass } from "./pill";

const listingArgs = (category: string | null, page: number) => ({
  type: "book" as const,
  category: category ?? undefined,
  page,
  limit: BOOKS_PAGE_SIZE,
});

function ExtraPage({ category, page }: { category: string | null; page: number }) {
  const { data } = useGetListingsQuery(listingArgs(category, page));
  return data?.items.map((book) => (
    <li key={book.id}>
      <BookCard book={book} headingLevel="h2" />
    </li>
  ));
}

export function BooksBrowser({
  categories,
  initialCategory,
  initialData,
}: {
  categories: CategoryDto[];
  initialCategory: string | null;
  initialData: Paginated<ListingCardDto>;
}) {
  const t = useTranslations("Books");
  const dispatch = usePublicDispatch();
  const filters = usePublicSelector((state) => state.listingFilters);
  const param = useSearchParams().get("category");
  const category = categories.some((c) => c.slug === param) ? param : null;
  const page = filters.category === category ? filters.page : 1;
  const isInitial = category === initialCategory;

  useEffect(() => {
    dispatch((innerDispatch, getState) => {
      if (getState().listingFilters.category !== category) innerDispatch(setCategory(category));
    });
  }, [category, dispatch]);

  const first = useGetListingsQuery(listingArgs(category, 1), { skip: isInitial });
  const last = useGetListingsQuery(listingArgs(category, page), { skip: page === 1 });

  const data = isInitial ? initialData : (first.currentData ?? first.data ?? initialData);
  const stale = !isInitial && !first.currentData;
  const failed = (stale && first.isError) || (page > 1 && last.isError);
  const loading = (stale && !first.isError) || (page > 1 && last.isFetching);
  const hasMore = !stale && page * BOOKS_PAGE_SIZE < data.total;

  function select(event: MouseEvent<HTMLAnchorElement>) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    window.history.replaceState(null, "", event.currentTarget.getAttribute("href"));
  }

  const chips = [{ slug: null, name: t("all") }, ...categories];

  return (
    <div className="flex flex-col gap-6 md:gap-8">
      <ul className="flex flex-wrap gap-2" aria-label={t("filterLabel")}>
        {chips.map(({ slug, name }) => {
          const selected = slug === category;
          return (
            <li key={slug ?? "all"}>
              <Link
                href={slug ? `/books?category=${slug}` : "/books"}
                prefetch={false}
                scroll={false}
                onClick={select}
                aria-current={selected ? "true" : undefined}
                className={`inline-flex min-h-12 items-center justify-center gap-1 rounded-full border px-6 py-2 text-label-lg transition-colors duration-150 ${selected ? "border-navy bg-navy text-surface-bright" : "border-outline-variant bg-surface-container hover:bg-surface-container-high"}`}
              >
                {selected && <Check className="size-4" aria-hidden="true" />}
                {name}
              </Link>
            </li>
          );
        })}
      </ul>

      <p className="sr-only" role="status">
        {loading ? t("loading") : t("count", { count: data.total })}
      </p>

      {failed && (
        <div className="flex flex-wrap items-center gap-4" role="alert">
          <p className="text-body-md">{t("error")}</p>
          <button type="button" className={pillClass("secondary")} onClick={() => (stale ? first : last).refetch()}>
            {t("retry")}
          </button>
        </div>
      )}

      {!stale && data.total === 0 ? (
        <EmptyState title={t("emptyTitle")}>
          <Link href="/books" prefetch={false} scroll={false} onClick={select} className={pillClass("secondary")}>
            {t("reset")}
          </Link>
        </EmptyState>
      ) : (
        <ul className={`${bookGridClass} transition-opacity duration-150 ${stale ? "opacity-50" : ""}`} aria-busy={loading}>
          {data.items.map((book) => (
            <li key={book.id}>
              <BookCard book={book} headingLevel="h2" />
            </li>
          ))}
          {!stale &&
            Array.from({ length: page - 1 }, (_, i) => <ExtraPage key={`${category}-${i + 2}`} category={category} page={i + 2} />)}
        </ul>
      )}

      {hasMore && (
        <button
          type="button"
          className={`self-center disabled:opacity-60 ${pillClass("secondary")}`}
          disabled={loading || failed}
          onClick={() => dispatch(setPage(page + 1))}
        >
          {loading ? t("loading") : t("loadMore")}
        </button>
      )}
    </div>
  );
}
