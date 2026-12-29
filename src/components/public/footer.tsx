import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { CONTACT_EMAIL } from "./constants";
import { LanguageSwitcher } from "./language-switcher";
import { containerClass } from "./section";

export function Footer() {
  const t = useTranslations("Footer");
  const nav = useTranslations("Nav");
  return (
    <footer className="on-navy mt-auto bg-navy text-surface-bright">
      <div className={`flex flex-col gap-6 py-8 md:py-12 ${containerClass}`}>
        <div className="flex flex-col gap-6 md:flex-row md:flex-wrap md:items-center md:justify-between md:gap-8">
          <div className="flex flex-col gap-1">
            <p className="font-heading text-title-lg">Bumble Nook</p>
            <p className="text-body-md opacity-90">{t("tagline")}</p>
          </div>
          <nav aria-label={t("navigation")}>
            <ul className="flex flex-wrap gap-6 md:gap-8">
              {(
                [
                  ["/", "home"],
                  ["/books", "books"],
                  ["/about", "about"],
                ] as const
              ).map(([href, key]) => (
                <li key={href}>
                  <Link href={href} className="inline-flex min-h-12 min-w-12 items-center text-label-lg hover:underline">
                    {nav(key)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="border-t border-outline pt-2 md:border-0 md:pt-0">
            <a href={`mailto:${CONTACT_EMAIL}`} className="inline-flex min-h-12 items-center text-body-md hover:underline">
              {CONTACT_EMAIL}
            </a>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-outline pt-4">
          <p className="text-label-md opacity-90">{t("copyright", { year: String(new Date().getFullYear()) })}</p>
          <LanguageSwitcher />
        </div>
      </div>
    </footer>
  );
}
