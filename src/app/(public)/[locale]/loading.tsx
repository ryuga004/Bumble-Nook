import { BookGridSkeleton } from "@/components/public/book-card";
import { containerClass } from "@/components/public/section";

export default function Loading() {
  return (
    <div className="flex flex-col gap-8 pt-8 pb-8 md:gap-16 md:pt-12 md:pb-16" aria-busy="true">
      <div className={`grid items-center gap-8 lg:grid-cols-12 ${containerClass}`}>
        <div className="flex flex-col items-center gap-4 lg:col-span-5 lg:items-start">
          <span className="skeleton block h-10 w-4/5 rounded-lg md:h-14" />
          <span className="skeleton block h-6 w-3/5 rounded-md" />
          <span className="skeleton block h-12 w-44 rounded-full" />
        </div>
        <div className="grid grid-cols-3 items-end gap-2 md:gap-6 lg:col-span-7">
          {[0, 1, 2].map((i) => (
            <span key={i} className="skeleton block aspect-[3/4] rounded-t-full rounded-b-xl" />
          ))}
        </div>
      </div>
      <div className={`flex flex-col gap-4 ${containerClass}`}>
        <span className="skeleton block h-9 w-48 rounded-lg" />
        <BookGridSkeleton count={4} />
      </div>
    </div>
  );
}
