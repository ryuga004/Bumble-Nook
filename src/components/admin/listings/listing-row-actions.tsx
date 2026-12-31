"use client";

import { MoreHorizontalIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { AdminListingRowDto } from "@/lib/api-types";
import { DeleteListingDialog } from "./delete-listing-dialog";
import { useStatusChange } from "./use-status-change";

export function ListingRowActions({ listing }: { listing: AdminListingRowDto }) {
  const { id, title, status } = listing;
  const [confirming, setConfirming] = useState(false);
  const { changeStatus, isChangingStatus } = useStatusChange();

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button variant="ghost" size="icon-lg" className="size-9" aria-label={`More actions for ${title}`} />}
        >
          <MoreHorizontalIcon aria-hidden className="size-5" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52">
          <DropdownMenuItem render={<Link href={`/admin/listings/${id}`} />}>Edit</DropdownMenuItem>
          {status !== "archived" && (
            <DropdownMenuItem
              disabled={isChangingStatus}
              onClick={() => changeStatus(id, status === "published" ? "draft" : "published")}
            >
              {status === "published" ? "Unpublish" : "Publish"}
            </DropdownMenuItem>
          )}
          <DropdownMenuItem
            disabled={isChangingStatus}
            onClick={() => changeStatus(id, status === "archived" ? "draft" : "archived")}
          >
            {status === "archived" ? "Restore to draft" : "Archive"}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" onClick={() => setConfirming(true)}>
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <DeleteListingDialog id={id} title={title} open={confirming} onOpenChange={setConfirming} />
    </>
  );
}
