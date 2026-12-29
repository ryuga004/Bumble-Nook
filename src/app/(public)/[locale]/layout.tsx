import type { Metadata, Viewport } from "next";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { locale as localeParam } from "next/root-params";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import "@/styles/public.css";

export const viewport: Viewport = {
  themeColor: "#22304A",
};

export async function generateMetadata(): Promise<Metadata> {
  const param = await localeParam();
  const locale = hasLocale(routing.locales, param) ? param : routing.defaultLocale;
  const t = await getTranslations({ locale, namespace: "Metadata" });
  return {
    metadataBase: new URL(process.env.SITE_URL ?? "http://localhost:3000"),
    title: { default: t("title"), template: `%s · ${t("title")}` },
    description: t("description"),
    applicationName: "Bumble Nook",
    manifest: "/manifest.webmanifest",
    icons: {
      icon: [
        { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
        { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      ],
      apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
    },
    openGraph: { siteName: "Bumble Nook", type: "website", locale },
  };
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function PublicLayout({ children }: LayoutProps<"/[locale]">) {
  const locale = await localeParam();
  if (!hasLocale(routing.locales, locale)) notFound();
  const t = await getTranslations({ locale, namespace: "Nav" });

  return (
    <html lang={locale}>
      <body className="min-h-screen">
        <NextIntlClientProvider>
          <header className="border-b border-ink/10 p-4">
            <nav className="flex gap-4">
              <Link href="/">{t("home")}</Link>
              <Link href="/books">{t("books")}</Link>
              <Link href="/about">{t("about")}</Link>
            </nav>
          </header>
          <main className="p-4">{children}</main>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
