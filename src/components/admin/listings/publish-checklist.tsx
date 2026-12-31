import { CheckCircle2Icon, CircleIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ListingFormState } from "./form-state";

export function checklist(state: ListingFormState) {
  return [
    { label: "Title", done: state.title.trim().length > 0, required: true },
    { label: "Cover image", done: state.images.length > 0, required: true },
    { label: "Buy link", done: state.links.some((l) => l.url.trim().startsWith("https://")), required: true },
    { label: "Description", done: state.description.trim().length > 0, required: false },
    { label: "Categories", done: state.categoryIds.length > 0, required: false },
    { label: "Age range", done: state.ageMin.value !== "" || state.ageMax.value !== "", required: false },
  ];
}

export function PublishChecklist({ state }: { state: ListingFormState }) {
  const items = checklist(state);
  const ready = items.filter((i) => i.required).every((i) => i.done);
  return (
    <div className="grid gap-3">
      <p className={cn("text-sm font-medium", ready ? "text-emerald-700" : "text-amber-700")}>
        {ready ? "Ready to publish" : "Needs a few things before publishing"}
      </p>
      <ul className="grid gap-2">
        {items.map((item) => (
          <li key={item.label} className="flex items-center gap-2 text-sm">
            {item.done ? (
              <CheckCircle2Icon aria-hidden className="size-5 shrink-0 text-emerald-600" />
            ) : (
              <CircleIcon aria-hidden className={cn("size-5 shrink-0", item.required ? "text-amber-500" : "text-muted-foreground")} />
            )}
            <span className={item.done ? "" : "text-muted-foreground"}>{item.label}</span>
            <span className="sr-only">{item.done ? "done" : "missing"}</span>
            {!item.required && <span className="ml-auto text-xs text-muted-foreground">Optional</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}
