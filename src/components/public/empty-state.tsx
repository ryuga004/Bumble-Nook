import type { ReactNode } from "react";
import { BeeMascot } from "./bee-mascot";

export function EmptyState({ title, text, children }: { title: string; text?: string; children?: ReactNode }) {
  return (
    <div className="flex animate-fade-in flex-col items-center gap-3 rounded-2xl border border-dashed border-outline-variant bg-surface-container-low px-6 py-12 text-center md:py-16">
      <span className="flex size-24 items-center justify-center rounded-full bg-surface-bright shadow-card">
        <BeeMascot className="size-16 motion-safe:animate-[bee-float_3s_ease-in-out_infinite]" />
      </span>
      <p className="max-w-md font-heading text-headline-sm text-balance wrap-anywhere">{title}</p>
      {text && <p className="max-w-md text-body-md text-pretty text-on-surface-variant">{text}</p>}
      {children && <div className="pt-2">{children}</div>}
    </div>
  );
}
