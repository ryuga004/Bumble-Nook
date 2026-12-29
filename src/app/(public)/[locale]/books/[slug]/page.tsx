import { getTranslations } from "next-intl/server";

export default async function BookPage({ params }: PageProps<"/[locale]/books/[slug]">) {
  const { slug } = await params;
  const t = await getTranslations("Book");
  return (
    <section>
      <p>{t("placeholder", { slug })}</p>
    </section>
  );
}
