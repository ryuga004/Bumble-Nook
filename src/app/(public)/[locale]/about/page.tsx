import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("About");
  return { title: t("title") };
}

export default async function AboutPage() {
  const t = await getTranslations("About");
  return (
    <section>
      <h1 className="text-2xl font-bold">{t("title")}</h1>
      <p>{t("placeholder")}</p>
    </section>
  );
}
