"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { AdminListingDto } from "@/lib/api-types";
import { DeleteListingDialog } from "./delete-listing-dialog";
import { useStatusChange } from "./use-status-change";

export function ListingStatusActions({ listing, disabled }: { listing: AdminListingDto; disabled: boolean }) {
  const { id, title, status } = listing;
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const { changeStatus, isChangingStatus } = useStatusChange();
  const locked = disabled || isChangingStatus;

  return (
    <div className="grid gap-2 [&>button]:h-10 [&>button]:w-full">
      {status === "published" ? (
        <Button type="button" variant="outline" disabled={locked} onClick={() => changeStatus(id, "draft")}>
          Unpublish
        </Button>
      ) : (
        <Button type="button" variant="outline" disabled={locked} onClick={() => changeStatus(id, "published")}>
          Publish
        </Button>
      )}
      <Button
        type="button"
        variant="outline"
        disabled={locked}
        onClick={() => changeStatus(id, status === "archived" ? "draft" : "archived")}
      >
        {status === "archived" ? "Restore to draft" : "Archive"}
      </Button>
      <Button type="button" variant="destructive" onClick={() => setConfirming(true)}>
        Delete
      </Button>
      <DeleteListingDialog
        id={id}
        title={title}
        open={confirming}
        onOpenChange={setConfirming}
        onDeleted={() => router.replace("/admin/listings")}
      />
    </div>
  );
}
