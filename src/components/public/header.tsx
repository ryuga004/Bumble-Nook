import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { BeeMascot } from "./bee-mascot";
import { NavLinks } from "./nav-links";
import { containerClass } from "./section";

export function Header() {
  const t = useTranslations("Nav");
  return (
    <header className="border-b border-outline-variant bg-surface">
      <div className={`flex min-h-16 flex-wrap items-center justify-between gap-x-4 md:min-h-20 ${containerClass}`}>
        <Link href="/" aria-label={t("logo")} className="inline-flex min-h-12 items-center gap-2 rounded-full">
          <BeeMascot className="size-9 shrink-0" />
          <span className="font-heading text-title-lg whitespace-nowrap">Bumble Nook</span>
        </Link>
        <NavLinks />
      </div>
    </header>
  );
}
