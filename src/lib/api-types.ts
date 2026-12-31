import type { ListingStatus, ListingType, UploadRole } from "@/lib/validation";

export type ApiSuccess<T> = { data: T };
export type ApiError = { error: { code: string; message: string; details?: unknown } };

export type Paginated<T> = { items: T[]; page: number; limit: number; total: number };

export type CategoryDto = { id: string; slug: string; name: string; position: number };

export type CategoryWithCountDto = CategoryDto & { bookCount: number };

export type MediaDto = { id: string; url: string; contentType: string; originalName: string; sizeBytes: number };

export type LinkDto = { label: string; url: string };

export type ListingCardDto = {
  id: string;
  type: ListingType;
  slug: string;
  title: string;
  ageMinMonths: number | null;
  ageMaxMonths: number | null;
  categories: CategoryDto[];
  cover: MediaDto | null;
  publishedAt: string | null;
};

export type ListingDetailDto = ListingCardDto & {
  description: string;
  images: MediaDto[];
  video: MediaDto | null;
  samplePdf: MediaDto | null;
  links: LinkDto[];
};

export type PublicListingDetailDto = ListingDetailDto & { related: ListingCardDto[] };

export type HomeDto = {
  newest: ListingCardDto[];
  freeSample: { slug: string; title: string; cover: MediaDto | null; samplePdf: MediaDto } | null;
};

export type AdminListingDto = ListingDetailDto & {
  status: ListingStatus;
  archivedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type AdminListingRowDto = ListingCardDto & {
  status: ListingStatus;
  updatedAt: string;
};

export type UploadTicketDto = {
  assetId: string;
  uploadUrl: string;
  method: "PUT";
  headers: Record<string, string>;
  expiresIn: number;
};

export type UploadedAssetDto = MediaDto & { role: UploadRole };

export type AdminCategoryDto = CategoryDto & { listingCount: number };

export type ListingStatusCounts = Record<ListingStatus, number> & { all: number };

export type AttentionItem = {
  id: string;
  title: string;
  status: ListingStatus;
  missing: ("cover" | "link" | "description")[];
};

export type AdminOverviewDto = {
  counts: ListingStatusCounts;
  categories: number;
  attention: AttentionItem[];
  recent: AdminListingRowDto[];
};

export type AdminMeDto = { id: string; name: string; email: string };
