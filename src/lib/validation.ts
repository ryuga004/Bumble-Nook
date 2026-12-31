import { z } from "zod";

export const LISTING_TYPES = ["book", "printable", "digital", "physical", "bundle"] as const;
export const LISTING_STATUSES = ["draft", "published", "archived"] as const;
export const UPLOAD_ROLES = ["image", "video", "sample_pdf"] as const;

export type ListingType = (typeof LISTING_TYPES)[number];
export type ListingStatus = (typeof LISTING_STATUSES)[number];
export type UploadRole = (typeof UPLOAD_ROLES)[number];

export const UPLOAD_RULES: Record<UploadRole, { types: readonly string[]; maxBytes: number }> = {
  image: { types: ["image/jpeg", "image/png", "image/webp"], maxBytes: 5 * 1024 * 1024 },
  video: { types: ["video/mp4", "video/webm"], maxBytes: 100 * 1024 * 1024 },
  sample_pdf: { types: ["application/pdf"], maxBytes: 10 * 1024 * 1024 },
};

export const EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "video/mp4": "mp4",
  "video/webm": "webm",
  "application/pdf": "pdf",
};

export function matchesMagicBytes(contentType: string, b: Uint8Array): boolean {
  const ascii = (from: number, to: number) => String.fromCharCode(...b.slice(from, to));
  switch (contentType) {
    case "image/jpeg":
      return b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
    case "image/png":
      return b[0] === 0x89 && ascii(1, 4) === "PNG";
    case "image/webp":
      return ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP";
    case "application/pdf":
      return ascii(0, 5) === "%PDF-";
    case "video/mp4":
      return ascii(4, 8) === "ftyp";
    case "video/webm":
      return b[0] === 0x1a && b[1] === 0x45 && b[2] === 0xdf && b[3] === 0xa3;
    default:
      return false;
  }
}

export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

const slug = z
  .string()
  .trim()
  .max(80)
  .refine((s) => s === "" || SLUG_PATTERN.test(s), "Use only a-z, 0-9 and single hyphens");

const httpsUrl = z
  .string()
  .trim()
  .max(2000)
  .refine((raw) => {
    try {
      const u = new URL(raw);
      return u.protocol === "https:" && !u.username && !u.password && u.hostname.includes(".");
    } catch {
      return false;
    }
  }, "Must be a valid https URL");

const ageMonths = z.number().int().min(0).max(18 * 12).nullable();

export const uploadRequestSchema = z
  .object({
    role: z.enum(UPLOAD_ROLES),
    contentType: z.string().max(100),
    size: z.number().int().positive(),
    filename: z.string().trim().min(1).max(200),
  })
  .superRefine((v, ctx) => {
    const rule = UPLOAD_RULES[v.role];
    if (!rule.types.includes(v.contentType)) {
      ctx.addIssue({ code: "custom", path: ["contentType"], message: `File type not allowed for ${v.role}` });
    }
    if (v.size > rule.maxBytes) {
      ctx.addIssue({
        code: "custom",
        path: ["size"],
        message: `File must be ${Math.round(rule.maxBytes / 1024 / 1024)} MB or smaller`,
      });
    }
  });

export const listingInputSchema = z
  .object({
    type: z.enum(LISTING_TYPES),
    title: z.string().trim().min(1, "Title is required").max(200),
    slug: slug.default(""),
    description: z.string().trim().max(10000).default(""),
    ageMinMonths: ageMonths.default(null),
    ageMaxMonths: ageMonths.default(null),
    categoryIds: z.array(z.uuid()).max(20).default([]),
    links: z
      .array(z.object({ label: z.string().trim().min(1).max(60), url: httpsUrl }))
      .max(20)
      .default([]),
    imageIds: z.array(z.uuid()).max(20).default([]),
    videoId: z.uuid().nullable().default(null),
    samplePdfId: z.uuid().nullable().default(null),
  })
  .strict()
  .transform((v) => ({ ...v, slug: v.slug || slugify(v.title) }))
  .superRefine((v, ctx) => {
    if (!v.slug) ctx.addIssue({ code: "custom", path: ["slug"], message: "Slug is required" });
    if (v.ageMinMonths !== null && v.ageMaxMonths !== null && v.ageMinMonths > v.ageMaxMonths) {
      ctx.addIssue({ code: "custom", path: ["ageMaxMonths"], message: "Maximum age must be at least the minimum age" });
    }
    if (new Set(v.links.map((l) => l.url)).size !== v.links.length) {
      ctx.addIssue({ code: "custom", path: ["links"], message: "Duplicate link URL" });
    }
    if (new Set(v.imageIds).size !== v.imageIds.length) {
      ctx.addIssue({ code: "custom", path: ["imageIds"], message: "Duplicate image" });
    }
    if (new Set(v.categoryIds).size !== v.categoryIds.length) {
      ctx.addIssue({ code: "custom", path: ["categoryIds"], message: "Duplicate category" });
    }
  });

export type ListingInput = z.input<typeof listingInputSchema>;
export type ListingData = z.output<typeof listingInputSchema>;

export const listingStatusSchema = z.object({ status: z.enum(LISTING_STATUSES) }).strict();

export const categoryInputSchema = z
  .object({
    name: z.string().trim().min(1).max(60),
    slug: slug.default(""),
    position: z.number().int().min(0).max(1000).default(0),
  })
  .strict()
  .transform((v) => ({ ...v, slug: v.slug || slugify(v.name) }));

export type CategoryInput = z.input<typeof categoryInputSchema>;

export const adminListingQuerySchema = z.object({
  status: z.enum(LISTING_STATUSES).optional(),
  type: z.enum(LISTING_TYPES).optional(),
  q: z.string().trim().max(100).optional(),
  page: z.coerce.number().int().min(1).max(10000).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const publicListingQuerySchema = z.object({
  type: z.enum(LISTING_TYPES).optional(),
  category: z.string().trim().max(80).regex(SLUG_PATTERN).optional(),
  q: z.string().trim().max(100).optional().transform((v) => v || undefined),
  page: z.coerce.number().int().min(1).max(10000).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(24),
});
