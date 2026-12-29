"use client";

import { PlusIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { LISTING_STATUSES, LISTING_TYPES, type ListingStatus, type ListingType } from "@/lib/validation";
import { useAdminDispatch, useAdminSelector } from "@/store/hooks";
import { setListingQuery } from "@/store/slices/admin-ui-slice";
import { STATUS_LABELS, TYPE_LABELS } from "./labels";
import { OptionSelect } from "./option-select";

const statusOptions = [
  { value: "all" as const, label: "All statuses" },
  ...LISTING_STATUSES.map((value) => ({ value, label: STATUS_LABELS[value] })),
];
const typeOptions = [
  { value: "all" as const, label: "All types" },
  ...LISTING_TYPES.map((value) => ({ value, label: TYPE_LABELS[value] })),
];

export function ListingsToolbar() {
  const dispatch = useAdminDispatch();
  const { q, status, type } = useAdminSelector((state) => state.adminUi.listingQuery);
  const [search, setSearch] = useState(q);
  const debounced = useDebouncedValue(search.trim(), 300);

  const applied = useRef(q);

  useEffect(() => {
    if (debounced === applied.current) return;
    applied.current = debounced;
    dispatch(setListingQuery({ q: debounced }));
  }, [debounced, dispatch]);

  return (
    <div className="flex flex-wrap items-center gap-2" role="search">
      <Input
        type="search"
        aria-label="Search listings by title"
        placeholder="Search titles…"
        maxLength={100}
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        className="w-full sm:w-64"
      />
      <OptionSelect<"all" | ListingStatus>
        label="Filter by status"
        value={status ?? "all"}
        options={statusOptions}
        onChange={(value) => dispatch(setListingQuery({ status: value === "all" ? undefined : value }))}
      />
      <OptionSelect<"all" | ListingType>
        label="Filter by type"
        value={type ?? "all"}
        options={typeOptions}
        onChange={(value) => dispatch(setListingQuery({ type: value === "all" ? undefined : value }))}
      />
      <Link href="/admin/listings/new" className={buttonVariants({ className: "ml-auto" })}>
        <PlusIcon aria-hidden />
        New listing
      </Link>
    </div>
  );
}
