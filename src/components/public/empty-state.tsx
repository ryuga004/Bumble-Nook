import type { ReactNode } from "react";
import { BeeMascot } from "./bee-mascot";

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl bg-surface-container px-6 py-12 text-center">
      <BeeMascot className="size-20" />
      <p className="font-heading text-headline-sm">{title}</p>
      {children}
    </div>
  );
}
