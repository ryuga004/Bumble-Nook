import { sql } from "drizzle-orm";
import {
  bigint,
  boolean,
  check,
  integer,
  pgEnum,
  pgSchema,
  pgTable,
  primaryKey,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";

const schemaName = process.env.DB_SCHEMA?.trim();
const namespace = schemaName && schemaName !== "public" ? pgSchema(schemaName) : undefined;
const table = (namespace ? namespace.table.bind(namespace) : pgTable) as typeof pgTable;
const enumType = (namespace ? namespace.enum.bind(namespace) : pgEnum) as typeof pgEnum;

const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
};

export const user = table("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  role: text("role").notNull().default("user"),
  disabled: boolean("disabled").notNull().default(false),
  ...timestamps,
});

export const session = table("session", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  token: text("token").notNull().unique(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  ...timestamps,
});

export const account = table("account", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: timestamp("access_token_expires_at", { withTimezone: true }),
  refreshTokenExpiresAt: timestamp("refresh_token_expires_at", { withTimezone: true }),
  scope: text("scope"),
  password: text("password"),
  ...timestamps,
});

export const verification = table("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  ...timestamps,
});

export const rateLimit = table("rate_limit", {
  id: text("id").primaryKey(),
  key: text("key").notNull().unique(),
  count: integer("count").notNull(),
  lastRequest: bigint("last_request", { mode: "number" }).notNull(),
});

export const listingType = enumType("listing_type", [
  "book",
  "printable",
  "digital",
  "physical",
  "bundle",
]);

export const listingStatus = enumType("listing_status", ["draft", "published", "archived"]);

export const assetRole = enumType("asset_role", ["image", "video", "sample_pdf", "download"]);

export const assetStatus = enumType("asset_status", ["pending", "ready", "delete_pending"]);

export const category = table("category", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  position: integer("position").notNull().default(0),
  ...timestamps,
});

export const listing = table(
  "listing",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    type: listingType("type").notNull().default("book"),
    title: text("title").notNull(),
    slug: text("slug").notNull().unique(),
    description: text("description").notNull().default(""),
    ageMinMonths: integer("age_min_months"),
    ageMaxMonths: integer("age_max_months"),
    status: listingStatus("status").notNull().default("draft"),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    archivedAt: timestamp("archived_at", { withTimezone: true }),
    ...timestamps,
  },
  (t) => [
    check(
      "listing_age_range_check",
      sql`(${t.ageMinMonths} IS NULL OR ${t.ageMinMonths} >= 0) AND (${t.ageMaxMonths} IS NULL OR ${t.ageMaxMonths} >= 0) AND (${t.ageMinMonths} IS NULL OR ${t.ageMaxMonths} IS NULL OR ${t.ageMinMonths} <= ${t.ageMaxMonths})`,
    ),
  ],
);

export const listingCategory = table(
  "listing_category",
  {
    listingId: uuid("listing_id")
      .notNull()
      .references(() => listing.id, { onDelete: "cascade" }),
    categoryId: uuid("category_id")
      .notNull()
      .references(() => category.id, { onDelete: "restrict" }),
  },
  (t) => [primaryKey({ columns: [t.listingId, t.categoryId] })],
);

export const listingLink = table(
  "listing_link",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    listingId: uuid("listing_id")
      .notNull()
      .references(() => listing.id, { onDelete: "cascade" }),
    label: text("label").notNull(),
    url: text("url").notNull(),
    position: integer("position").notNull().default(0),
    ...timestamps,
  },
  (t) => [unique("listing_link_listing_url_unique").on(t.listingId, t.url)],
);

export const asset = table("asset", {
  id: uuid("id").primaryKey().defaultRandom(),
  listingId: uuid("listing_id").references(() => listing.id, { onDelete: "set null" }),
  role: assetRole("role").notNull(),
  key: text("key").notNull().unique(),
  contentType: text("content_type").notNull(),
  sizeBytes: bigint("size_bytes", { mode: "number" }).notNull(),
  originalName: text("original_name").notNull().default(""),
  position: integer("position").notNull().default(0),
  status: assetStatus("status").notNull().default("pending"),
  ...timestamps,
});

export type Listing = typeof listing.$inferSelect;
export type Category = typeof category.$inferSelect;
export type ListingLink = typeof listingLink.$inferSelect;
export type Asset = typeof asset.$inferSelect;
