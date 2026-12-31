"use client";

import { cn } from "@/lib/utils";
import type { ListingStatus } from "@/lib/validation";
import { useGetAdminOverviewQuery } from "@/store/admin-api";
import { useAdminDispatch, useAdminSelector } from "@/store/hooks";
import { setListingQuery } from "@/store/slices/admin-ui-slice";

const TABS: { value: ListingStatus | undefined; label: string; key: "all" | ListingStatus }[] = [
  { value: undefined, label: "All", key: "all" },
  { value: "published", label: "Published", key: "published" },
  { value: "draft", label: "Drafts", key: "draft" },
  { value: "archived", label: "Archived", key: "archived" },
];

export function StatusTabs() {
  const dispatch = useAdminDispatch();
  const status = useAdminSelector((state) => state.adminUi.listingQuery.status);
  const { data } = useGetAdminOverviewQuery();

  return (
    <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
      <div role="tablist" aria-label="Filter by status" className="inline-flex gap-1 rounded-xl border bg-background p-1">
        {TABS.map((tab) => {
          const active = status === tab.value;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => dispatch(setListingQuery({ status: tab.value }))}
              className={cn(
                "inline-flex h-10 items-center gap-2 rounded-lg px-4 text-sm font-medium whitespace-nowrap outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50",
                active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              {tab.label}
              {data && (
                <span
                  className={cn(
                    "min-w-6 rounded-full px-1.5 text-xs tabular-nums",
                    active ? "bg-primary-foreground/20" : "bg-muted",
                  )}
                >
                  {data.counts[tab.key]}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
