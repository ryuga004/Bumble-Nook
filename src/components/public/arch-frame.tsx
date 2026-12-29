import type { ReactNode } from "react";

export function ArchFrame({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`aspect-[3/4] w-full overflow-hidden rounded-t-full rounded-b-xl p-1 md:p-2 ${className}`}>
      <div className="relative size-full overflow-hidden rounded-t-full rounded-b-lg bg-surface-bright">{children}</div>
    </div>
  );
}
