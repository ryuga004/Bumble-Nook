import { ExternalLink } from "lucide-react";
import { useTranslations } from "next-intl";
import type { LinkDto, MediaDto } from "@/lib/api-types";
import { pillClass } from "./pill";
import { SampleActions } from "./sample-actions";

function BuyLink({ link, primary, className = "" }: { link: LinkDto; primary: boolean; className?: string }) {
  const t = useTranslations("Book");
  return (
    <a
      href={link.url}
      target="_blank"
      rel="noopener noreferrer"
      className={`${pillClass(primary ? "primary" : "secondary")} min-w-0 ${className}`}
    >
      <ExternalLink className="size-5 shrink-0" aria-hidden="true" />
      <span className="truncate">{t("buy", { label: link.label })}</span>
    </a>
  );
}

export function BuyLinks({ links, samplePdf, title }: { links: LinkDto[]; samplePdf: MediaDto | null; title: string }) {
  const t = useTranslations("Book");
  return (
    <div className="flex flex-col gap-4 md:pt-2">
      {links.length > 0 ? (
        <div className="flex flex-col gap-2">
          <div className="flex flex-col gap-2 md:flex-row md:flex-wrap md:items-center md:gap-4">
            {links.map((link, i) => (
              <BuyLink key={link.url} link={link} primary={i === 0} />
            ))}
          </div>
          <p className="text-center text-label-md text-on-surface-variant md:text-left">
            {links.length === 1 ? t("opensOne", { label: links[0].label }) : t("opensMany")}
          </p>
        </div>
      ) : (
        <p className="rounded-xl border border-dashed border-outline-variant bg-surface-container-low px-4 py-3 text-body-md text-on-surface-variant">
          {t("unavailable")}
        </p>
      )}
      {samplePdf && (
        <div className="flex flex-col gap-2 rounded-xl bg-surface-container p-4">
          <p className="text-label-lg">{t("sampleHint")}</p>
          <SampleActions file={samplePdf} title={title} />
        </div>
      )}
    </div>
  );
}

export function MobileBuyBar({ link }: { link: LinkDto }) {
  return (
    <div
      data-buy-bar
      className="fixed inset-x-0 bottom-0 z-40 border-t border-outline-variant bg-surface/95 px-4 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur-sm md:hidden"
    >
      <BuyLink link={link} primary className="w-full" />
    </div>
  );
}
