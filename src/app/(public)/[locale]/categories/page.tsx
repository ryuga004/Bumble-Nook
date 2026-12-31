import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { CategoryDirectory } from "@/components/public/category-directory";
import { containerClass } from "@/components/public/section";
import { pageMetadata } from "@/lib/seo";
import { listPublicCategories } from "@/server/listings";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const [locale, t] = await Promise.all([getLocale(), getTranslations("Directory")]);
  return pageMetadata({ href: "/categories", locale, title: t("title"), description: t("intro") });
}

export default async function CategoriesPage() {
  const [t, categories] = await Promise.all([getTranslations("Directory"), listPublicCategories()]);
  return (
    <div className={`flex flex-col gap-6 py-8 md:gap-8 md:pt-12 md:pb-16 ${containerClass}`}>
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-display-lg-mobile md:text-display-lg">{t("title")}</h1>
        <p className="max-w-prose text-body-md text-pretty text-on-surface-variant md:text-body-lg">{t("intro")}</p>
      </div>
      <CategoryDirectory categories={categories} />
    </div>
  );
}
