import { ImageIcon } from "lucide-react";
import Image from "next/image";
import type { MediaDto } from "@/lib/api-types";
import { cn } from "@/lib/utils";

export function ListingCover({ cover, className }: { cover: MediaDto | null; className?: string }) {
  return (
    <span className={cn("relative block shrink-0 overflow-hidden rounded-md border bg-muted", className)}>
      {cover ? (
        <Image src={cover.url} alt="" fill sizes="96px" unoptimized className="object-cover" />
      ) : (
        <span className="flex size-full items-center justify-center text-muted-foreground">
          <ImageIcon aria-hidden className="size-5" />
          <span className="sr-only">No cover</span>
        </span>
      )}
    </span>
  );
}
