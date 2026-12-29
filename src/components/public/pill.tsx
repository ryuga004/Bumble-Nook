import type { ComponentProps } from "react";
import { Link } from "@/i18n/navigation";

const VARIANTS = {
  primary: "bg-bumble-yellow text-navy hover:bg-bumble-yellow-hover",
  secondary: "border-2 border-navy bg-surface-bright text-navy hover:bg-surface-container",
};

export function pillClass(variant: keyof typeof VARIANTS = "primary") {
  return `inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-8 py-2 text-center text-label-lg transition-colors duration-150 ease-out ${VARIANTS[variant]}`;
}

export function PillLink({
  variant,
  className = "",
  ...props
}: ComponentProps<typeof Link> & { variant?: keyof typeof VARIANTS }) {
  return <Link {...props} className={`${pillClass(variant)} ${className}`} />;
}
