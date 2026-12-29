import type { ReactNode } from "react";

export const containerClass = "mx-auto w-full max-w-[1200px] px-4 md:px-8";

export function Section({
  title,
  action,
  children,
  className = containerClass,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`flex flex-col gap-4 md:gap-6 ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-heading text-headline-lg-mobile md:text-headline-lg">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}
