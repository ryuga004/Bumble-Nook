"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Link } from "@/i18n/navigation";
import type { CategoryDto } from "@/lib/api-types";

const VISIBLE = 6;

export function CategoryList({ categories }: { categories: CategoryDto[] }) {
  const t = useTranslations("Book");
  const [expanded, setExpanded] = useState(false);
  if (categories.length === 0) return null;
  const hidden = categories.length - VISIBLE;
  const shown = expanded || hidden <= 1 ? categories : categories.slice(0, VISIBLE);

  return (
    <ul className="flex flex-wrap items-center gap-2" aria-label={t("categories")}>
      {shown.map((c) => (
        <li key={c.id} className="max-w-full">
          <Link
            href={`/books?category=${c.slug}`}
            className={`inline-flex max-w-full items-center rounded-full px-3 py-1 text-label-md text-navy transition-colors duration-150 hover:bg-surface-container-high ${c.slug === "learning" ? "bg-learning-sage" : "bg-surface-container"}`}
          >
            <span className="truncate">{c.name}</span>
          </Link>
        </li>
      ))}
      {hidden > 1 && (
        <li>
          <button
            type="button"
            onClick={() => setExpanded((e) => !e)}
            aria-expanded={expanded}
            className="inline-flex items-center rounded-full border border-outline-variant px-3 py-1 text-label-md hover:bg-surface-container"
          >
            {expanded ? t("showLess") : t("moreCategories", { count: hidden })}
          </button>
        </li>
      )}
    </ul>
  );
}
