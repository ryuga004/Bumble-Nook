import { CaseUpper, Mail, Palette, Puzzle } from "lucide-react";
import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { CONTACT_EMAIL } from "@/components/public/constants";
import { PillLink } from "@/components/public/pill";
import { containerClass, Section } from "@/components/public/section";
import { pageMetadata } from "@/lib/seo";

const KINDS = [
  { key: "coloring", icon: Palette, tone: "bg-surface-container" },
  { key: "learning", icon: CaseUpper, tone: "bg-learning-sage" },
  { key: "games", icon: Puzzle, tone: "bg-surface-container" },
] as const;

export async function generateMetadata(): Promise<Metadata> {
  const [locale, t] = await Promise.all([getLocale(), getTranslations("About")]);
  return pageMetadata({ href: "/about", locale, title: t("metaTitle"), description: t("metaDescription") });
}

export default async function AboutPage() {
  const t = await getTranslations("About");
  return (
    <div className={`flex flex-col gap-8 py-8 md:gap-12 md:pt-12 md:pb-16 ${containerClass}`}>
      <section className="flex max-w-2xl flex-col gap-4">
        <h1 className="font-heading text-display-lg-mobile text-balance md:text-display-lg">{t("title")}</h1>
        <p className="text-body-md text-pretty text-on-surface-variant md:text-body-lg">{t("story")}</p>
      </section>

      <Section title={t("makeTitle")} className="">
        <ul className="grid gap-2 md:grid-cols-3 md:gap-6">
          {KINDS.map(({ key, icon: Icon, tone }) => (
            <li key={key} className={`flex flex-col gap-2 rounded-xl p-6 md:p-8 ${tone}`}>
              <Icon className="hidden size-8 md:block" aria-hidden="true" />
              <h3 className="font-heading text-title-lg md:text-headline-sm">{t(`${key}Title`)}</h3>
              <p className="text-body-md text-on-surface-variant">{t(`${key}Text`)}</p>
            </li>
          ))}
        </ul>
      </Section>

      <section className="flex flex-col items-start gap-6 rounded-2xl bg-surface-container p-6 md:flex-row md:items-center md:justify-between md:gap-12 md:p-12">
        <div className="flex max-w-xl flex-col items-start gap-4">
          <h2 className="font-heading text-headline-lg-mobile md:text-headline-lg">{t("contactTitle")}</h2>
          <p className="text-body-md text-pretty text-on-surface-variant md:text-body-lg">{t("contactText")}</p>
          <a href={`mailto:${CONTACT_EMAIL}`} className="inline-flex min-h-12 items-center gap-1 text-label-lg underline">
            <Mail className="size-5" aria-hidden="true" />
            {CONTACT_EMAIL}
          </a>
        </div>
        <PillLink href="/books" className="shrink-0">
          {t("cta")}
        </PillLink>
      </section>
    </div>
  );
}
