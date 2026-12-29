"use client";

import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";

const LINKS = [
  { href: "/", key: "home", className: "hidden md:inline-flex" },
  { href: "/books", key: "books", className: "inline-flex" },
  { href: "/about", key: "about", className: "inline-flex" },
] as const;

export function NavLinks() {
  const t = useTranslations("Nav");
  const pathname = usePathname();
  return (
    <nav aria-label={t("main")}>
      <ul className="flex items-center gap-1 md:gap-4">
        {LINKS.map(({ href, key, className }) => {
          const current = pathname === href;
          const within = href !== "/" && pathname.startsWith(`${href}/`);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={current ? "page" : within ? "true" : undefined}
                className={`min-h-12 items-center rounded-full px-2 text-label-lg whitespace-nowrap transition-colors duration-150 hover:bg-surface-container md:px-4 ${current ? "bg-surface-container" : ""} ${className}`}
              >
                {t(key)}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
