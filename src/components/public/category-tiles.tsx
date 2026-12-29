import { ArrowRight, BookOpen, CaseUpper, Palette, Puzzle } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { CategoryDto } from "@/lib/api-types";

const STYLES = {
  coloring: { icon: Palette, tone: "bg-surface-container hover:bg-surface-container-high" },
  learning: { icon: CaseUpper, tone: "bg-learning-sage hover:bg-surface-container-high" },
  games: { icon: Puzzle, tone: "bg-surface-container hover:bg-surface-container-high" },
};

const FALLBACK = { icon: BookOpen, tone: "border border-outline-variant bg-surface-container-low hover:bg-surface-container-high" };

const isKnown = (slug: string): slug is keyof typeof STYLES => Object.hasOwn(STYLES, slug);

export function CategoryTiles({ categories }: { categories: CategoryDto[] }) {
  const t = useTranslations("Categories");
  return (
    <ul className="grid grid-cols-1 gap-2 md:grid-cols-3 md:gap-6">
      {categories.map(({ id, slug, name }) => {
        const { icon: Icon, tone } = isKnown(slug) ? STYLES[slug] : FALLBACK;
        return (
          <li key={id}>
            <Link
              href={`/books?category=${slug}`}
              className={`flex h-full items-center justify-between gap-4 rounded-xl p-6 transition-colors duration-150 ease-out md:p-8 ${tone}`}
            >
              <span className="flex items-center gap-4 md:flex-col md:items-start md:gap-1">
                <Icon className="size-7 shrink-0" aria-hidden="true" />
                <span className="flex flex-col md:gap-1">
                  <span className="font-heading text-title-lg md:text-headline-sm">{name}</span>
                  {isKnown(slug) && <span className="text-body-md text-on-surface-variant">{t(slug)}</span>}
                </span>
              </span>
              <ArrowRight className="size-6 shrink-0" aria-hidden="true" />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
