import Link from "next/link";
import { Link as LocaleLink } from "@/i18n/navigation";
import { BeeMascot } from "./bee-mascot";
import { pillClass } from "./pill";
import { containerClass } from "./section";

export function NotFoundView({
  title,
  text,
  action,
  href,
  localized = true,
}: {
  title: string;
  text: string;
  action: string;
  href: string;
  localized?: boolean;
}) {
  const ActionLink = localized ? LocaleLink : Link;
  return (
    <div className={`flex flex-1 flex-col items-center justify-center gap-6 py-16 text-center ${containerClass}`}>
      <div className="flex size-32 items-center justify-center rounded-full bg-surface-container md:size-40">
        <BeeMascot className="size-20 md:size-28" />
      </div>
      <div className="flex flex-col items-center gap-2">
        <h1 className="font-heading text-display-lg-mobile text-balance md:text-display-lg">{title}</h1>
        <p className="max-w-prose text-body-md text-pretty text-on-surface-variant md:text-body-lg">{text}</p>
      </div>
      <ActionLink href={href} className={pillClass()}>
        {action}
      </ActionLink>
    </div>
  );
}
