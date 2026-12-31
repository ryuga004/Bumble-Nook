import { containerClass } from "@/components/public/section";

export default function Loading() {
  return (
    <div className={`flex flex-col gap-6 py-8 md:gap-8 md:pt-12 md:pb-16 ${containerClass}`} aria-busy="true">
      <div className="flex flex-col gap-2">
        <span className="skeleton block h-10 w-64 rounded-lg md:h-14" />
        <span className="skeleton block h-6 w-full max-w-md rounded-md" />
      </div>
      <span className="skeleton block h-12 w-full rounded-full md:max-w-md" />
      <ul className="grid grid-cols-1 gap-2 min-[480px]:grid-cols-2 md:gap-3 lg:grid-cols-3">
        {Array.from({ length: 9 }, (_, i) => (
          <li key={i} className="skeleton block h-16 rounded-xl" />
        ))}
      </ul>
    </div>
  );
}
