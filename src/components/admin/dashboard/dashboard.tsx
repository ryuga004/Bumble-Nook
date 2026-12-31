"use client";

import {
  AlertTriangleIcon,
  ArchiveIcon,
  BookOpenIcon,
  CheckCircle2Icon,
  ChevronRightIcon,
  FilePenLineIcon,
  PlusIcon,
  TagsIcon,
} from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { AttentionItem } from "@/lib/api-types";
import { cn } from "@/lib/utils";
import type { ListingStatus } from "@/lib/validation";
import { useGetAdminOverviewQuery } from "@/store/admin-api";
import { useAdminDispatch } from "@/store/hooks";
import { resetListingQuery, setListingQuery } from "@/store/slices/admin-ui-slice";
import { LoadError } from "../load-error";
import { PageHeader } from "../page-header";
import { formatDate } from "../listings/labels";
import { ListingCover } from "../listings/listing-cover";
import { StatusBadge } from "../listings/status-badge";

const MISSING_LABELS: Record<AttentionItem["missing"][number], string> = {
  cover: "No cover image",
  link: "No buy link",
  description: "No description",
};

function StatCard({
  label,
  value,
  icon: Icon,
  tone,
  href,
  onClick,
}: {
  label: string;
  value: number | undefined;
  icon: typeof BookOpenIcon;
  tone: string;
  href: string;
  onClick?: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className="group flex items-center gap-4 rounded-xl border bg-background p-5 shadow-xs outline-none transition-[box-shadow,transform] hover:-translate-y-0.5 hover:shadow-md focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <span className={cn("flex size-12 shrink-0 items-center justify-center rounded-xl", tone)}>
        <Icon aria-hidden className="size-6" />
      </span>
      <span className="grid min-w-0">
        <span className="text-sm text-muted-foreground">{label}</span>
        {value === undefined ? (
          <Skeleton className="mt-1 h-8 w-12" />
        ) : (
          <span className="text-3xl font-semibold tabular-nums">{value}</span>
        )}
      </span>
      <ChevronRightIcon
        aria-hidden
        className="ml-auto size-5 text-muted-foreground transition-transform group-hover:translate-x-0.5"
      />
    </Link>
  );
}

export function Dashboard() {
  const dispatch = useAdminDispatch();
  const { data, error, isError, refetch } = useGetAdminOverviewQuery(undefined, { refetchOnMountOrArgChange: true });

  const filter = (status?: ListingStatus) => () => {
    dispatch(resetListingQuery());
    if (status) dispatch(setListingQuery({ status }));
  };

  if (isError && !data) return <LoadError error={error} onRetry={refetch} />;

  return (
    <div className="grid gap-8">
      <PageHeader
        title="Dashboard"
        description="An overview of your catalogue and what needs attention."
        actions={
          <>
            <Link href="/admin/categories" className={buttonVariants({ variant: "outline", size: "lg", className: "h-11 px-4" })}>
              <TagsIcon aria-hidden />
              Categories
            </Link>
            <Link href="/admin/listings/new" className={buttonVariants({ size: "lg", className: "h-11 px-4" })}>
              <PlusIcon aria-hidden />
              New listing
            </Link>
          </>
        }
      />

      <section aria-label="Catalogue totals" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="All listings" value={data?.counts.all} icon={BookOpenIcon} tone="bg-sky-50 text-sky-700" href="/admin/listings" onClick={filter()} />
        <StatCard label="Published" value={data?.counts.published} icon={CheckCircle2Icon} tone="bg-emerald-50 text-emerald-700" href="/admin/listings" onClick={filter("published")} />
        <StatCard label="Drafts" value={data?.counts.draft} icon={FilePenLineIcon} tone="bg-amber-50 text-amber-700" href="/admin/listings" onClick={filter("draft")} />
        <StatCard label="Archived" value={data?.counts.archived} icon={ArchiveIcon} tone="bg-zinc-100 text-zinc-700" href="/admin/listings" onClick={filter("archived")} />
      </section>

      <div className="grid gap-6 xl:grid-cols-5">
        <section aria-labelledby="attention-heading" className="grid content-start gap-4 rounded-xl border bg-background p-5 xl:col-span-2">
          <div className="flex items-center gap-2">
            <AlertTriangleIcon aria-hidden className="size-5 text-amber-600" />
            <h2 id="attention-heading" className="text-lg font-semibold">
              Needs attention
            </h2>
          </div>
          {!data ? (
            <div className="grid gap-3">
              {[0, 1, 2].map((i) => (
                <Skeleton key={i} className="h-14 w-full" />
              ))}
            </div>
          ) : data.attention.length === 0 ? (
            <p className="flex items-center gap-2 rounded-lg bg-emerald-50 p-4 text-emerald-800">
              <CheckCircle2Icon aria-hidden className="size-5 shrink-0" />
              Every listing has a cover, a buy link and a description.
            </p>
          ) : (
            <ul className="grid gap-2">
              {data.attention.map((item) => (
                <li key={item.id}>
                  <Link
                    href={`/admin/listings/${item.id}`}
                    className="grid gap-1.5 rounded-lg border p-3 outline-none hover:bg-muted/60 focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    <span className="flex items-center justify-between gap-3">
                      <span className="truncate font-medium">{item.title}</span>
                      <StatusBadge status={item.status} />
                    </span>
                    <span className="flex flex-wrap gap-1.5">
                      {item.missing.map((m) => (
                        <span key={m} className="rounded-md bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-800">
                          {MISSING_LABELS[m]}
                        </span>
                      ))}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <p className="text-sm text-muted-foreground">A listing needs a cover image and a buy link before it can be published.</p>
        </section>

        <section aria-labelledby="recent-heading" className="grid content-start gap-4 rounded-xl border bg-background p-5 xl:col-span-3">
          <div className="flex items-center justify-between gap-3">
            <h2 id="recent-heading" className="text-lg font-semibold">
              Recently updated
            </h2>
            <Link href="/admin/listings" onClick={filter()} className="text-sm font-medium underline-offset-4 hover:underline">
              View all listings
            </Link>
          </div>
          {!data ? (
            <div className="grid gap-3">
              {[0, 1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : data.recent.length === 0 ? (
            <div className="grid justify-items-center gap-3 rounded-lg border border-dashed p-8 text-center">
              <BookOpenIcon aria-hidden className="size-8 text-muted-foreground" />
              <p className="font-medium">No listings yet</p>
              <p className="text-sm text-muted-foreground">Create your first book to see it here.</p>
              <Link href="/admin/listings/new" className={buttonVariants({ size: "lg", className: "h-11 px-4" })}>
                <PlusIcon aria-hidden />
                New listing
              </Link>
            </div>
          ) : (
            <ul className="grid divide-y">
              {data.recent.map((listing) => (
                <li key={listing.id}>
                  <Link
                    href={`/admin/listings/${listing.id}`}
                    className="flex items-center gap-4 rounded-lg px-2 py-3 outline-none hover:bg-muted/60 focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    <ListingCover cover={listing.cover} className="h-14 w-11" />
                    <span className="grid min-w-0 flex-1">
                      <span className="truncate font-medium">{listing.title}</span>
                      <span className="text-sm text-muted-foreground">Updated {formatDate(listing.updatedAt)}</span>
                    </span>
                    <StatusBadge status={listing.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <p className="text-sm text-muted-foreground">
        {data ? `${data.categories} ${data.categories === 1 ? "category" : "categories"} in total.` : "\u00a0"}
      </p>
    </div>
  );
}
