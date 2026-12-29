"use client";

import { Check, ChevronDown, Globe } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { LOCALE_NAMES, routing } from "@/i18n/routing";

export function LanguageSwitcher() {
  const t = useTranslations("Footer");
  const current = useLocale();
  const pathname = usePathname();
  return (
    <details className="group relative">
      <summary
        aria-label={t("language")}
        className="inline-flex min-h-12 cursor-pointer list-none items-center gap-2 rounded-full border border-surface-bright/60 px-4 text-label-md [&::-webkit-details-marker]:hidden"
      >
        <Globe className="size-4" aria-hidden="true" />
        <span lang={current}>{LOCALE_NAMES[current]}</span>
        <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden="true" />
      </summary>
      <ul className="absolute bottom-full left-0 z-10 mb-2 max-h-80 w-56 overflow-y-auto rounded-lg bg-surface-bright p-2 text-navy">
        {routing.locales.map((locale) => (
          <li key={locale}>
            <Link
              href={pathname}
              locale={locale}
              lang={locale}
              hrefLang={locale}
              prefetch={false}
              aria-current={locale === current ? "true" : undefined}
              className="flex min-h-12 items-center justify-between rounded-md px-3 text-label-md hover:bg-surface-container"
            >
              {LOCALE_NAMES[locale]}
              {locale === current && <Check className="size-4" aria-hidden="true" />}
            </Link>
          </li>
        ))}
      </ul>
    </details>
  );
}
