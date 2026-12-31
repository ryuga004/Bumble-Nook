import type { CategoryDto } from "@/lib/api-types";

export function CategoryChips({ categories, max = 3 }: { categories: CategoryDto[]; max?: number }) {
  if (categories.length === 0) return <span className="text-muted-foreground">—</span>;
  const shown = categories.slice(0, max);
  const rest = categories.length - shown.length;
  return (
    <span className="flex flex-wrap gap-1" title={categories.map((c) => c.name).join(", ")}>
      {shown.map((c) => (
        <span key={c.id} className="max-w-40 truncate rounded-md bg-muted px-2 py-0.5 text-xs font-medium">
          {c.name}
        </span>
      ))}
      {rest > 0 && <span className="rounded-md border px-2 py-0.5 text-xs text-muted-foreground">+{rest}</span>}
    </span>
  );
}
