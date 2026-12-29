import { getTranslations } from "next-intl/server";

export default async function HomePage() {
  const t = await getTranslations("Home");
  return (
    <section>
      <h1 className="text-2xl font-bold">{t("title")}</h1>
      <p>{t("placeholder")}</p>
    </section>
  );
}
