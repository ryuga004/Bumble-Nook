"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const links = [
  { href: "/listings", label: "Listings" },
  { href: "/categories", label: "Categories" },
];

export function NavLinks() {
  const pathname = usePathname().replace(/^\/admin(?=\/|$)/, "") || "/";
  return (
    <nav aria-label="Main" className="flex gap-1">
      {links.map(({ href, label }) => {
        const active = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "rounded-md px-2.5 py-1 text-sm outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50",
              active ? "bg-muted font-medium" : "text-muted-foreground",
            )}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
