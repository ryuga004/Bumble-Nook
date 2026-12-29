import { Badge } from "@/components/ui/badge";
import type { ListingStatus } from "@/lib/validation";
import { STATUS_LABELS } from "./labels";

const variants = { draft: "secondary", published: "default", archived: "outline" } as const;

export function StatusBadge({ status }: { status: ListingStatus }) {
  return <Badge variant={variants[status]}>{STATUS_LABELS[status]}</Badge>;
}
