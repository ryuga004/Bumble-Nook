"use client";

import { SearchIcon, XIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { LISTING_TYPES, type ListingType } from "@/lib/validation";
import { useAdminDispatch, useAdminSelector } from "@/store/hooks";
import { setListingQuery } from "@/store/slices/admin-ui-slice";
import { TYPE_LABELS } from "./labels";
import { OptionSelect } from "./option-select";

const typeOptions = [
  { value: "all" as const, label: "All types" },
  ...LISTING_TYPES.map((value) => ({ value, label: TYPE_LABELS[value] })),
];

export function ListingsToolbar({ onClear }: { onClear: () => void }) {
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

  const filtered = Boolean(q || status || type);

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center" role="search">
      <div className="relative w-full sm:max-w-md sm:flex-1">
        <SearchIcon aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          aria-label="Search listings by title"
          placeholder="Search by title…"
          maxLength={100}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="h-11 bg-background pr-10 pl-10 text-base"
        />
        {search && (
          <button
            type="button"
            onClick={() => setSearch("")}
            aria-label="Clear search"
            className="absolute top-1/2 right-1.5 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <XIcon aria-hidden className="size-4" />
          </button>
        )}
      </div>
      <OptionSelect<"all" | ListingType>
        label="Filter by type"
        value={type ?? "all"}
        options={typeOptions}
        onChange={(value) => dispatch(setListingQuery({ type: value === "all" ? undefined : value }))}
        className="h-11 w-full bg-background sm:w-44"
      />
      {filtered && (
        <Button
          variant="ghost"
          size="lg"
          className="h-11 self-start sm:self-auto"
          onClick={() => {
            setSearch("");
            applied.current = "";
            onClear();
          }}
        >
          <XIcon aria-hidden />
          Clear filters
        </Button>
      )}
    </div>
  );
}
