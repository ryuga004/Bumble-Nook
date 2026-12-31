import { BookGridSkeleton } from "@/components/public/book-card";
import { containerClass } from "@/components/public/section";

export default function Loading() {
  return (
    <div className={`flex flex-col gap-6 py-8 md:gap-8 md:pt-12 md:pb-16 ${containerClass}`} aria-busy="true">
      <div className="flex flex-col gap-2">
        <span className="skeleton block h-10 w-56 rounded-lg md:h-14" />
        <span className="skeleton block h-6 w-full max-w-md rounded-md" />
      </div>
      <span className="skeleton block h-12 w-full rounded-full md:max-w-md" />
      <div className="flex gap-2 overflow-hidden">
        {[64, 96, 88, 112, 80, 104].map((w, i) => (
          <span key={i} className="skeleton block h-11 shrink-0 rounded-full" style={{ width: w }} />
        ))}
      </div>
      <BookGridSkeleton count={8} />
    </div>
  );
}
