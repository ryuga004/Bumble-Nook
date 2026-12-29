import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { NotFoundView } from "@/components/public/not-found-view";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("NotFound");
  return { title: t("title"), description: t("text") };
}

export default function NotFound() {
  const t = useTranslations("NotFound");
  return <NotFoundView title={t("title")} text={t("text")} action={t("cta")} href="/books" />;
}
