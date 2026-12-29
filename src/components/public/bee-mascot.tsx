export function BeeMascot({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 96 96" fill="none" aria-hidden="true" focusable="false">
      <g stroke="#22304A" strokeWidth="4" strokeLinecap="round">
        <ellipse cx="36" cy="26" rx="14" ry="11" fill="#FFFFFF" />
        <ellipse cx="60" cy="26" rx="14" ry="11" fill="#FFFFFF" />
        <ellipse cx="48" cy="54" rx="26" ry="21" fill="#FFC933" />
        <path d="M38 35V73M52 33.5V74.5" />
        <path d="M59 58c2.500 2.500 6.500 2.500 9 0" strokeWidth="3" />
      </g>
      <circle cx="63" cy="49" r="3" fill="#22304A" />
    </svg>
  );
}
