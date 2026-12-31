"use client";

import { ExternalLinkIcon, MenuIcon, PlusIcon, XIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { BeeMascot } from "@/components/public/bee-mascot";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { NavLinks } from "./nav-links";
import { SignOutButton } from "./sign-out-button";

function Brand() {
  return (
    <Link
      href="/admin"
      className="flex items-center gap-2.5 rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <BeeMascot className="size-9 shrink-0" />
      <span className="grid leading-tight">
        <span className="font-semibold">Bumble Nook</span>
        <span className="text-xs text-muted-foreground">Admin</span>
      </span>
    </Link>
  );
}

function SidebarBody({ email, onNavigate }: { email: string; onNavigate?: () => void }) {
  return (
    <div className="flex h-full flex-col gap-6">
      <Link
        href="/admin/listings/new"
        onClick={onNavigate}
        className={buttonVariants({ size: "lg", className: "h-11 w-full text-[0.95rem]" })}
      >
        <PlusIcon aria-hidden className="size-5" />
        New listing
      </Link>
      <NavLinks onNavigate={onNavigate} />
      <a
        href="/"
        target="_blank"
        rel="noreferrer"
        className="flex h-11 items-center gap-3 rounded-lg px-3 text-[0.95rem] font-medium text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <ExternalLinkIcon aria-hidden className="size-5 shrink-0" />
        View website
        <span className="sr-only">(opens in a new tab)</span>
      </a>
      <div className="mt-auto grid gap-3 border-t pt-4">
        <div className="grid min-w-0">
          <span className="text-xs text-muted-foreground">Signed in as</span>
          <span className="truncate text-sm font-medium" title={email}>
            {email}
          </span>
        </div>
        <SignOutButton />
      </div>
    </div>
  );
}

export function AppShell({ email, children }: { email: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const [seenPath, setSeenPath] = useState(pathname);
  if (seenPath !== pathname) {
    setSeenPath(pathname);
    setOpen(false);
  }

  return (
    <div className="min-h-screen bg-muted/40">
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-background focus:px-3 focus:py-2 focus:text-sm focus:ring-3 focus:ring-ring/50"
      >
        Skip to content
      </a>

      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col gap-8 border-r bg-background px-4 py-6 lg:flex">
        <Brand />
        <SidebarBody email={email} />
      </aside>

      <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b bg-background/95 px-4 backdrop-blur lg:hidden">
        <Brand />
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "Close menu" : "Open menu"}
          className={buttonVariants({ variant: "outline", size: "icon-lg", className: "size-11" })}
        >
          {open ? <XIcon aria-hidden className="size-5" /> : <MenuIcon aria-hidden className="size-5" />}
        </button>
      </header>

      <div
        id="mobile-nav"
        className={cn(
          "fixed inset-x-0 top-16 bottom-0 z-20 overflow-y-auto border-b bg-background px-4 py-6 lg:hidden",
          open ? "block" : "hidden",
        )}
      >
        <SidebarBody email={email} onNavigate={() => setOpen(false)} />
      </div>

      <main id="content" tabIndex={-1} className="outline-none lg:pl-64">
        <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-10 lg:py-10">{children}</div>
      </main>
    </div>
  );
}
