export function CategoryTag({ slug, name }: { slug: string; name: string }) {
  const tone = slug === "learning" ? "bg-learning-sage" : "bg-surface-container";
  return <span className={`inline-flex items-center rounded-full px-3 py-1 text-label-md text-navy ${tone}`}>{name}</span>;
}
