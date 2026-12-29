import { Link } from "@/i18n/navigation";
import type { ListingCardDto } from "@/lib/api-types";
import { AgeBadge } from "./age-badge";
import { CoverImage } from "./cover-image";

export const bookGridClass = "grid grid-cols-2 items-stretch gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-6";

export function BookCard({ book, headingLevel = "h3" }: { book: ListingCardDto; headingLevel?: "h2" | "h3" }) {
  const Heading = headingLevel;
  return (
    <Link
      href={`/books/${book.slug}`}
      className="group flex h-full flex-col gap-2 rounded-xl bg-surface-container p-2 transition-colors duration-150 ease-out hover:bg-surface-container-high md:gap-4 md:p-4"
    >
      <span className="relative block aspect-[3/4] w-full overflow-hidden rounded-lg bg-surface-bright">
        <CoverImage
          media={book.cover}
          alt={book.title}
          sizes="(min-width: 1024px) 260px, (min-width: 768px) 30vw, 45vw"
          className="object-cover transition-transform duration-[250ms] ease-image motion-safe:group-hover:scale-[1.04]"
        />
      </span>
      <span className="flex flex-col gap-1 px-1 pb-1 md:px-0 md:pb-0">
        <AgeBadge min={book.ageMinMonths} max={book.ageMaxMonths} />
        <Heading className="font-heading text-title-md font-semibold break-words md:text-title-lg">{book.title}</Heading>
      </span>
    </Link>
  );
}

export function BookGrid({ books, headingLevel }: { books: ListingCardDto[]; headingLevel?: "h2" | "h3" }) {
  return (
    <ul className={bookGridClass}>
      {books.map((book) => (
        <li key={book.id}>
          <BookCard book={book} headingLevel={headingLevel} />
        </li>
      ))}
    </ul>
  );
}
