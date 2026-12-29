export type AgeUnit = "months" | "years";

export function toYears(months: number): number {
  return Math.round((months / 12) * 2) / 2;
}

export function ageRangeParts(min: number | null, max: number | null) {
  if (min === null && max === null) return null;
  const useMonths = (min !== null && min < 24 && min % 12 !== 0) || (max !== null && max < 24 && max % 12 !== 0);
  const unit: AgeUnit = useMonths ? "months" : "years";
  const fmt = (m: number) => (unit === "months" ? m : toYears(m));
  return { min: min === null ? null : fmt(min), max: max === null ? null : fmt(max), unit };
}

export function formatAgeRange(min: number | null, max: number | null): string | null {
  const p = ageRangeParts(min, max);
  if (!p) return null;
  const suffix = p.unit === "months" ? " months" : "";
  if (p.min !== null && p.max !== null) return p.min === p.max ? `${p.min}${suffix}` : `${p.min}–${p.max}${suffix}`;
  if (p.min !== null) return `${p.min}+${suffix}`;
  return `0–${p.max}${suffix}`;
}

export function schemaAgeRange(min: number | null, max: number | null): string | undefined {
  if (min === null && max === null) return undefined;
  const y = (m: number) => Math.floor(m / 12);
  if (max === null) return `${y(min!)}-`;
  return `${y(min ?? 0)}-${y(max)}`;
}
