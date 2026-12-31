import { BookGridSkeleton } from "@/components/public/book-card";
import { containerClass } from "@/components/public/section";

export default function Loading() {
  return (
    <div className="flex flex-col gap-8 pt-4 pb-8 md:gap-12 md:pt-8 md:pb-16" aria-busy="true">
      <div className={containerClass}>
        <span className="skeleton block h-12 w-32 rounded-full" />
      </div>
      <div className={`grid items-start gap-6 md:grid-cols-2 md:gap-12 ${containerClass}`}>
        <div className="flex flex-col gap-4">
          <span className="skeleton block aspect-[4/3] w-full rounded-2xl" />
          <div className="grid grid-cols-4 gap-2 md:gap-4">
            {[0, 1, 2, 3].map((i) => (
              <span key={i} className="skeleton block aspect-square rounded-md" />
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-4">
          <span className="skeleton block h-7 w-24 rounded-full" />
          <span className="skeleton block h-10 w-11/12 rounded-lg md:h-14" />
          <div className="flex gap-2">
            {[72, 96, 64].map((w, i) => (
              <span key={i} className="skeleton block h-7 rounded-full" style={{ width: w }} />
            ))}
          </div>
          {[100, 96, 92, 70].map((w, i) => (
            <span key={i} className="skeleton block h-5 rounded-md" style={{ width: `${w}%` }} />
          ))}
          <span className="skeleton mt-2 block h-12 w-full rounded-full md:w-56" />
        </div>
      </div>
      <div className={`flex flex-col gap-4 ${containerClass}`}>
        <span className="skeleton block h-9 w-64 rounded-lg" />
        <BookGridSkeleton count={4} />
      </div>
    </div>
  );
}
