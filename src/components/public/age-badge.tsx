import { useTranslations } from "next-intl";
import { ageRangeParts, formatAgeRange } from "@/lib/age";

export function AgeBadge({ min, max }: { min: number | null; max: number | null }) {
  const t = useTranslations("Age");
  const parts = ageRangeParts(min, max);
  const range = formatAgeRange(min, max)?.replace(" months", "");
  if (!parts || !range) return null;
  return (
    <span className="inline-flex items-center self-start rounded-full bg-coral px-3 py-1 text-label-md text-navy">
      {t(parts.unit, { range })}
    </span>
  );
}
