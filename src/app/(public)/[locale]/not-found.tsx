import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export default function NotFound() {
  const t = useTranslations("NotFound");
  return (
    <section>
      <h1 className="text-2xl font-bold">{t("title")}</h1>
      <Link href="/">{t("back")}</Link>
    </section>
  );
}
