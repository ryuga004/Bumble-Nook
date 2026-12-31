import { cn } from "@/lib/utils";
import type { ListingStatus } from "@/lib/validation";
import { STATUS_LABELS } from "./labels";

export const STATUS_STYLES: Record<ListingStatus, { badge: string; dot: string }> = {
  published: { badge: "bg-emerald-50 text-emerald-800 ring-emerald-600/20", dot: "bg-emerald-500" },
  draft: { badge: "bg-amber-50 text-amber-800 ring-amber-600/25", dot: "bg-amber-500" },
  archived: { badge: "bg-zinc-100 text-zinc-700 ring-zinc-500/20", dot: "bg-zinc-400" },
};

export function StatusBadge({ status, className }: { status: ListingStatus; className?: string }) {
  const style = STATUS_STYLES[status];
  return (
    <span
      className={cn(
        "inline-flex h-7 items-center gap-1.5 rounded-full px-2.5 text-xs font-semibold whitespace-nowrap ring-1 ring-inset",
        style.badge,
        className,
      )}
    >
      <span aria-hidden className={cn("size-2 rounded-full", style.dot)} />
      {STATUS_LABELS[status]}
    </span>
  );
}
