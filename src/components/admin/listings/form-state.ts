import type { AgeUnit } from "@/lib/age";
import type { AdminListingDto, MediaDto } from "@/lib/api-types";
import type { ListingInput, ListingType } from "@/lib/validation";

export type FormAsset = MediaDto;
export type AgeField = { value: string; unit: AgeUnit };
export type LinkField = { key: string; label: string; url: string };

export type ListingFormState = {
  type: ListingType;
  title: string;
  slug: string;
  slugEdited: boolean;
  description: string;
  ageMin: AgeField;
  ageMax: AgeField;
  categoryIds: string[];
  links: LinkField[];
  images: FormAsset[];
  video: FormAsset | null;
  samplePdf: FormAsset | null;
};

export type UpdateForm = (updater: (state: ListingFormState) => Partial<ListingFormState>) => void;

function toAgeField(months: number | null): AgeField {
  if (months === null) return { value: "", unit: "years" };
  if (months % 12 === 0) return { value: String(months / 12), unit: "years" };
  return { value: String(months), unit: "months" };
}

export function ageToMonths({ value, unit }: AgeField) {
  if (value.trim() === "" || Number.isNaN(Number(value))) return null;
  return Math.round(Number(value) * (unit === "years" ? 12 : 1));
}

export function toFormState(listing?: AdminListingDto): ListingFormState {
  return {
    type: listing?.type ?? "book",
    title: listing?.title ?? "",
    slug: listing?.slug ?? "",
    slugEdited: Boolean(listing),
    description: listing?.description ?? "",
    ageMin: toAgeField(listing?.ageMinMonths ?? null),
    ageMax: toAgeField(listing?.ageMaxMonths ?? null),
    categoryIds: listing?.categories.map((c) => c.id) ?? [],
    links: listing?.links.map((link) => ({ key: crypto.randomUUID(), ...link })) ?? [],
    images: listing?.images ?? [],
    video: listing?.video ?? null,
    samplePdf: listing?.samplePdf ?? null,
  };
}

export function toListingInput(state: ListingFormState): ListingInput {
  return {
    type: state.type,
    title: state.title,
    slug: state.slug,
    description: state.description,
    ageMinMonths: ageToMonths(state.ageMin),
    ageMaxMonths: ageToMonths(state.ageMax),
    categoryIds: state.categoryIds,
    links: state.links.map(({ label, url }) => ({ label, url })),
    imageIds: state.images.map((image) => image.id),
    videoId: state.video?.id ?? null,
    samplePdfId: state.samplePdf?.id ?? null,
  };
}

export function move<T>(items: T[], index: number, offset: number) {
  const target = index + offset;
  if (target < 0 || target >= items.length) return items;
  const next = [...items];
  const [item] = next.splice(index, 1);
  next.splice(target, 0, item);
  return next;
}

export function formatBytes(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
