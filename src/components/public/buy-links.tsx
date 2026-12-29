import { Download, ExternalLink } from "lucide-react";
import { useTranslations } from "next-intl";
import type { LinkDto, MediaDto } from "@/lib/api-types";
import { pillClass } from "./pill";

function BuyLink({ link, primary, className = "" }: { link: LinkDto; primary: boolean; className?: string }) {
  const t = useTranslations("Book");
  return (
    <a
      href={link.url}
      target="_blank"
      rel="noopener noreferrer"
      className={`${pillClass(primary ? "primary" : "secondary")} ${className}`}
    >
      <ExternalLink className="size-5 shrink-0" aria-hidden="true" />
      {t("buy", { label: link.label })}
    </a>
  );
}

export function SampleLink({ file, className = "" }: { file: MediaDto; className?: string }) {
  const t = useTranslations("Book");
  return (
    <a href={`${file.url}?download=1`} className={`${pillClass("secondary")} ${className}`}>
      <Download className="size-5 shrink-0" aria-hidden="true" />
      {t("sample")}
    </a>
  );
}

export function BuyLinks({ links, samplePdf }: { links: LinkDto[]; samplePdf: MediaDto | null }) {
  const t = useTranslations("Book");
  return (
    <div className="flex flex-col gap-2 md:pt-2">
      <div className="flex flex-col gap-2 md:flex-row md:flex-wrap md:items-center md:gap-4">
        {links.map((link, i) => (
          <BuyLink key={link.url} link={link} primary={i === 0} />
        ))}
        {samplePdf && <SampleLink file={samplePdf} />}
      </div>
      {links.length > 0 && (
        <p className="text-center text-label-md text-on-surface-variant md:text-left">
          {links.length === 1 ? t("opensOne", { label: links[0].label }) : t("opensMany")}
        </p>
      )}
    </div>
  );
}

export function MobileBuyBar({ link }: { link: LinkDto }) {
  return (
    <div data-buy-bar className="fixed inset-x-0 bottom-0 z-40 border-t border-outline-variant bg-surface px-4 py-2 md:hidden">
      <BuyLink link={link} primary className="w-full" />
    </div>
  );
}
