import { Link } from "@/i18n/navigation";
import type { ListingCardDto } from "@/lib/api-types";
import { AgeBadge } from "./age-badge";
import { CoverImage } from "./cover-image";

export const bookGridClass =
  "grid grid-cols-2 items-stretch gap-3 min-[400px]:gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-6";

const COVER_SIZES = "(min-width: 1200px) 270px, (min-width: 1024px) 22vw, (min-width: 768px) 30vw, 46vw";

export function BookCard({
  book,
  headingLevel = "h3",
  priority = false,
}: {
  book: ListingCardDto;
  headingLevel?: "h2" | "h3";
  priority?: boolean;
}) {
  const Heading = headingLevel;
  return (
    <Link
      href={`/books/${book.slug}`}
      title={book.title}
      className="book-card group flex h-full min-w-0 flex-col gap-3 rounded-xl bg-surface-container p-2 shadow-card hover:bg-surface-container-high md:gap-4 md:p-4"
    >
      <span className="book-cover block aspect-[3/4] w-full overflow-hidden rounded-lg bg-surface-bright">
        <CoverImage media={book.cover} alt={book.title} sizes={COVER_SIZES} priority={priority} className="object-cover" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-1 px-1 pb-1 md:px-0 md:pb-0">
        <AgeBadge min={book.ageMinMonths} max={book.ageMaxMonths} />
        <Heading className="line-clamp-2 font-heading text-title-md font-semibold wrap-anywhere md:text-title-lg">
          {book.title}
        </Heading>
        {book.categories.length > 0 && (
          <span className="mt-auto truncate pt-1 text-label-md font-semibold text-on-surface-variant">
            {book.categories.map((c) => c.name).join(" · ")}
          </span>
        )}
      </span>
    </Link>
  );
}

export function BookCardSkeleton() {
  return (
    <span className="flex h-full flex-col gap-3 rounded-xl bg-surface-container p-2 md:gap-4 md:p-4" aria-hidden="true">
      <span className="skeleton block aspect-[3/4] w-full rounded-lg" />
      <span className="flex flex-col gap-2 px-1 pb-1 md:px-0 md:pb-0">
        <span className="skeleton block h-6 w-20 rounded-full" />
        <span className="skeleton block h-5 w-11/12 rounded-md" />
        <span className="skeleton block h-5 w-2/3 rounded-md" />
      </span>
    </span>
  );
}

export function BookGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <ul className={bookGridClass} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <li key={i}>
          <BookCardSkeleton />
        </li>
      ))}
    </ul>
  );
}

export function BookGrid({
  books,
  headingLevel,
  priorityCount = 0,
}: {
  books: ListingCardDto[];
  headingLevel?: "h2" | "h3";
  priorityCount?: number;
}) {
  return (
    <ul className={bookGridClass}>
      {books.map((book, i) => (
        <li key={book.id} className="min-w-0">
          <BookCard book={book} headingLevel={headingLevel} priority={i < priorityCount} />
        </li>
      ))}
    </ul>
  );
}
