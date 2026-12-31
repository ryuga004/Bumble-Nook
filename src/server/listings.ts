import "server-only";
import { and, asc, count, desc, eq, exists, ilike, inArray, ne, sql, type SQL } from "drizzle-orm";
import { db, schema } from "@/db";
import type {
  AdminCategoryDto,
  AdminListingDto,
  AdminListingRowDto,
  AdminOverviewDto,
  AttentionItem,
  CategoryDto,
  CategoryWithCountDto,
  HomeDto,
  LinkDto,
  ListingCardDto,
  ListingDetailDto,
  MediaDto,
  Paginated,
  PublicListingDetailDto,
} from "@/lib/api-types";
import { deleteObjects } from "@/lib/storage";
import type { ListingData, ListingStatus, ListingType } from "@/lib/validation";
import { badRequest, notFoundError } from "@/server/http";

const { listing, listingCategory, listingLink, category, asset } = schema;

type ListingRow = typeof listing.$inferSelect;
type AssetRow = typeof asset.$inferSelect;

export const mediaUrl = (id: string) => `/api/media/${id}`;

function toMedia(a: AssetRow): MediaDto {
  return { id: a.id, url: mediaUrl(a.id), contentType: a.contentType, originalName: a.originalName, sizeBytes: a.sizeBytes };
}

function toCategory(c: typeof category.$inferSelect): CategoryDto {
  return { id: c.id, slug: c.slug, name: c.name, position: c.position };
}

async function relations(ids: string[]) {
  const cats = new Map<string, CategoryDto[]>();
  const links = new Map<string, LinkDto[]>();
  const assets = new Map<string, AssetRow[]>();
  if (ids.length === 0) return { cats, links, assets };

  const [catRows, linkRows, assetRows] = await Promise.all([
    db
      .select({ listingId: listingCategory.listingId, c: category })
      .from(listingCategory)
      .innerJoin(category, eq(category.id, listingCategory.categoryId))
      .where(inArray(listingCategory.listingId, ids))
      .orderBy(asc(category.position), asc(category.name)),
    db
      .select()
      .from(listingLink)
      .where(inArray(listingLink.listingId, ids))
      .orderBy(asc(listingLink.position)),
    db
      .select()
      .from(asset)
      .where(and(inArray(asset.listingId, ids), eq(asset.status, "ready")))
      .orderBy(asc(asset.position), asc(asset.createdAt)),
  ]);

  for (const r of catRows) cats.set(r.listingId, [...(cats.get(r.listingId) ?? []), toCategory(r.c)]);
  for (const l of linkRows) links.set(l.listingId, [...(links.get(l.listingId) ?? []), { label: l.label, url: l.url }]);
  for (const a of assetRows) assets.set(a.listingId!, [...(assets.get(a.listingId!) ?? []), a]);
  return { cats, links, assets };
}

type Rel = Awaited<ReturnType<typeof relations>>;

function toCard(row: ListingRow, rel: Rel): ListingCardDto {
  const cover = (rel.assets.get(row.id) ?? []).find((a) => a.role === "image");
  return {
    id: row.id,
    type: row.type,
    slug: row.slug,
    title: row.title,
    ageMinMonths: row.ageMinMonths,
    ageMaxMonths: row.ageMaxMonths,
    categories: rel.cats.get(row.id) ?? [],
    cover: cover ? toMedia(cover) : null,
    publishedAt: row.publishedAt?.toISOString() ?? null,
  };
}

function toDetail(row: ListingRow, rel: Rel): ListingDetailDto {
  const files = rel.assets.get(row.id) ?? [];
  const video = files.find((a) => a.role === "video");
  const pdf = files.find((a) => a.role === "sample_pdf");
  return {
    ...toCard(row, rel),
    description: row.description,
    images: files.filter((a) => a.role === "image").map(toMedia),
    video: video ? toMedia(video) : null,
    samplePdf: pdf ? toMedia(pdf) : null,
    links: rel.links.get(row.id) ?? [],
  };
}

function toAdmin(row: ListingRow, rel: Rel): AdminListingDto {
  return {
    ...toDetail(row, rel),
    status: row.status,
    archivedAt: row.archivedAt?.toISOString() ?? null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

async function cards(rows: ListingRow[]) {
  const rel = await relations(rows.map((r) => r.id));
  return rows.map((r) => {
    const card = toCard(r, rel);
    return { ...card, categories: card.categories.slice(0, CARD_CATEGORIES) };
  });
}

const published = eq(listing.status, "published");

const inCategorySlug = (slug: string) =>
  exists(
    db
      .select({ one: sql`1` })
      .from(listingCategory)
      .innerJoin(category, eq(category.id, listingCategory.categoryId))
      .where(and(eq(listingCategory.listingId, listing.id), eq(category.slug, slug))),
  );

const titleContains = (text: string) => ilike(listing.title, `%${text.replace(/[%_\\]/g, "\\$&")}%`);

const CARD_CATEGORIES = 3;

export async function listPublicCategories(): Promise<CategoryWithCountDto[]> {
  const bookCount = count(listing.id);
  const rows = await db
    .select({ c: category, bookCount })
    .from(category)
    .innerJoin(listingCategory, eq(listingCategory.categoryId, category.id))
    .innerJoin(listing, and(eq(listing.id, listingCategory.listingId), published, eq(listing.type, "book")))
    .groupBy(category.id)
    .orderBy(asc(category.position), asc(category.name));
  return rows.map((r) => ({ ...toCategory(r.c), bookCount: r.bookCount }));
}

export async function listPublished(q: {
  type?: ListingType;
  category?: string;
  q?: string;
  page: number;
  limit: number;
}): Promise<Paginated<ListingCardDto>> {
  const filters: SQL[] = [published];
  if (q.type) filters.push(eq(listing.type, q.type));
  if (q.category) filters.push(inCategorySlug(q.category));
  if (q.q) filters.push(titleContains(q.q));
  const where = and(...filters);
  const [rows, [{ total }]] = await Promise.all([
    db
      .select()
      .from(listing)
      .where(where)
      .orderBy(desc(listing.publishedAt), asc(listing.title))
      .limit(q.limit)
      .offset((q.page - 1) * q.limit),
    db.select({ total: count() }).from(listing).where(where),
  ]);
  return { items: await cards(rows), page: q.page, limit: q.limit, total };
}

export async function getPublishedBySlug(slug: string): Promise<PublicListingDetailDto | null> {
  const row = await db.query.listing.findFirst({ where: and(eq(listing.slug, slug), published) });
  if (!row) return null;
  const rel = await relations([row.id]);
  const detail = toDetail(row, rel);

  const catIds = detail.categories.map((c) => c.id);
  const sameCategory = catIds.length
    ? await db
        .select()
        .from(listing)
        .where(
          and(
            published,
            ne(listing.id, row.id),
            exists(
              db
                .select({ one: sql`1` })
                .from(listingCategory)
                .where(and(eq(listingCategory.listingId, listing.id), inArray(listingCategory.categoryId, catIds))),
            ),
          ),
        )
        .orderBy(desc(listing.publishedAt))
        .limit(4)
    : [];
  const fill =
    sameCategory.length < 4
      ? await db
          .select()
          .from(listing)
          .where(and(published, ne(listing.id, row.id)))
          .orderBy(desc(listing.publishedAt))
          .limit(8)
      : [];
  const seen = new Set(sameCategory.map((r) => r.id));
  const relatedRows = [...sameCategory, ...fill.filter((r) => !seen.has(r.id))].slice(0, 4);

  return { ...detail, related: await cards(relatedRows) };
}

export async function getHome(): Promise<HomeDto> {
  const newestRows = await db.select().from(listing).where(published).orderBy(desc(listing.publishedAt)).limit(4);
  const [sample] = await db
    .select({ id: listing.id, slug: listing.slug, title: listing.title, a: asset })
    .from(asset)
    .innerJoin(listing, eq(listing.id, asset.listingId))
    .where(and(published, eq(asset.role, "sample_pdf"), eq(asset.status, "ready")))
    .orderBy(desc(listing.publishedAt))
    .limit(1);
  const [cover] = sample
    ? await db
        .select()
        .from(asset)
        .where(and(eq(asset.listingId, sample.id), eq(asset.role, "image"), eq(asset.status, "ready")))
        .orderBy(asc(asset.position), asc(asset.createdAt))
        .limit(1)
    : [];
  return {
    newest: await cards(newestRows),
    freeSample: sample
      ? { slug: sample.slug, title: sample.title, cover: cover ? toMedia(cover) : null, samplePdf: toMedia(sample.a) }
      : null,
  };
}

export async function listAdmin(q: {
  status?: ListingStatus;
  type?: ListingType;
  q?: string;
  page: number;
  limit: number;
}): Promise<Paginated<AdminListingRowDto>> {
  const filters: SQL[] = [];
  if (q.status) filters.push(eq(listing.status, q.status));
  if (q.type) filters.push(eq(listing.type, q.type));
  if (q.q) filters.push(titleContains(q.q));
  const where = filters.length ? and(...filters) : undefined;
  const [rows, [{ total }]] = await Promise.all([
    db
      .select()
      .from(listing)
      .where(where)
      .orderBy(desc(listing.updatedAt))
      .limit(q.limit)
      .offset((q.page - 1) * q.limit),
    db.select({ total: count() }).from(listing).where(where),
  ]);
  const rel = await relations(rows.map((r) => r.id));
  return {
    items: rows.map((r) => ({ ...toCard(r, rel), status: r.status, updatedAt: r.updatedAt.toISOString() })),
    page: q.page,
    limit: q.limit,
    total,
  };
}

export async function getAdminListing(id: string): Promise<AdminListingDto> {
  const row = await db.query.listing.findFirst({ where: eq(listing.id, id) });
  if (!row) throw notFoundError("Listing not found");
  return toAdmin(row, await relations([id]));
}

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

async function purge(keys: string[]) {
  if (keys.length === 0) return;
  const { deleted } = await deleteObjects(keys);
  if (deleted.length) await db.delete(asset).where(inArray(asset.key, deleted));
}

async function applyRelations(tx: Tx, listingId: string, data: ListingData): Promise<string[]> {
  if (data.categoryIds.length) {
    const found = await tx.select({ id: category.id }).from(category).where(inArray(category.id, data.categoryIds));
    if (found.length !== data.categoryIds.length) throw badRequest("Unknown category");
  }

  const wanted = [
    ...data.imageIds.map((id, i) => ({ id, role: "image" as const, position: i })),
    ...(data.videoId ? [{ id: data.videoId, role: "video" as const, position: 0 }] : []),
    ...(data.samplePdfId ? [{ id: data.samplePdfId, role: "sample_pdf" as const, position: 0 }] : []),
  ];
  const ids = wanted.map((w) => w.id);
  if (new Set(ids).size !== ids.length) throw badRequest("The same file is used twice");

  const rows = ids.length ? await tx.select().from(asset).where(inArray(asset.id, ids)).for("update") : [];
  const byId = new Map(rows.map((r) => [r.id, r]));
  for (const w of wanted) {
    const a = byId.get(w.id);
    if (!a || a.status !== "ready" || a.role !== w.role || (a.listingId && a.listingId !== listingId)) {
      throw badRequest(`File ${w.id} is not an uploaded ${w.role.replace("_", " ")}`);
    }
  }

  await tx.delete(listingCategory).where(eq(listingCategory.listingId, listingId));
  if (data.categoryIds.length) {
    await tx.insert(listingCategory).values(data.categoryIds.map((categoryId) => ({ listingId, categoryId })));
  }

  await tx.delete(listingLink).where(eq(listingLink.listingId, listingId));
  if (data.links.length) {
    await tx.insert(listingLink).values(data.links.map((l, position) => ({ listingId, ...l, position })));
  }

  for (const w of wanted) {
    await tx.update(asset).set({ listingId, position: w.position }).where(eq(asset.id, w.id));
  }

  const dropped = await tx
    .update(asset)
    .set({ status: "delete_pending", listingId: null })
    .where(
      and(
        eq(asset.listingId, listingId),
        ids.length ? sql`${asset.id} NOT IN (${sql.join(ids.map((i) => sql`${i}`), sql`, `)})` : undefined,
      ),
    )
    .returning({ key: asset.key });
  return dropped.map((d) => d.key);
}

function fields(data: ListingData) {
  return {
    type: data.type,
    title: data.title,
    slug: data.slug,
    description: data.description,
    ageMinMonths: data.ageMinMonths,
    ageMaxMonths: data.ageMaxMonths,
  };
}

export async function createListing(data: ListingData): Promise<AdminListingDto> {
  const { id, dropped } = await db.transaction(async (tx) => {
    const [row] = await tx.insert(listing).values(fields(data)).returning({ id: listing.id });
    return { id: row.id, dropped: await applyRelations(tx, row.id, data) };
  });
  await purge(dropped);
  return getAdminListing(id);
}

export async function updateListing(id: string, data: ListingData): Promise<AdminListingDto> {
  const dropped = await db.transaction(async (tx) => {
    const [row] = await tx.select().from(listing).where(eq(listing.id, id)).for("update");
    if (!row) throw notFoundError("Listing not found");
    await tx.update(listing).set(fields(data)).where(eq(listing.id, id));
    const keys = await applyRelations(tx, id, data);
    if (row.status === "published") await assertPublishable(tx, id);
    return keys;
  });
  await purge(dropped);
  return getAdminListing(id);
}

async function assertPublishable(tx: Tx, id: string) {
  const [[images], [links]] = await Promise.all([
    tx
      .select({ n: count() })
      .from(asset)
      .where(and(eq(asset.listingId, id), eq(asset.role, "image"), eq(asset.status, "ready"))),
    tx.select({ n: count() }).from(listingLink).where(eq(listingLink.listingId, id)),
  ]);
  if (images.n === 0) throw badRequest("A published listing needs at least one image");
  if (links.n === 0) throw badRequest("A published listing needs at least one buy link");
}

export async function setListingStatus(id: string, status: ListingStatus): Promise<AdminListingDto> {
  await db.transaction(async (tx) => {
    const [row] = await tx.select().from(listing).where(eq(listing.id, id)).for("update");
    if (!row) throw notFoundError("Listing not found");
    if (status === "published") await assertPublishable(tx, id);
    const now = new Date();
    await tx
      .update(listing)
      .set({
        status,
        publishedAt: status === "published" ? (row.publishedAt ?? now) : row.publishedAt,
        archivedAt: status === "archived" ? now : null,
      })
      .where(eq(listing.id, id));
  });
  return getAdminListing(id);
}

export async function deleteListing(id: string): Promise<{ id: string; filesPendingCleanup: number }> {
  const keys = await db.transaction(async (tx) => {
    const marked = await tx
      .update(asset)
      .set({ status: "delete_pending", listingId: null })
      .where(eq(asset.listingId, id))
      .returning({ key: asset.key });
    const removed = await tx.delete(listing).where(eq(listing.id, id)).returning({ id: listing.id });
    if (removed.length === 0) throw notFoundError("Listing not found");
    return marked.map((m) => m.key);
  });
  const { deleted } = await deleteObjects(keys);
  if (deleted.length) await db.delete(asset).where(inArray(asset.key, deleted));
  return { id, filesPendingCleanup: keys.length - deleted.length };
}

export async function listAdminCategories(): Promise<AdminCategoryDto[]> {
  const listingCount = count(listingCategory.listingId);
  const rows = await db
    .select({ c: category, listingCount })
    .from(category)
    .leftJoin(listingCategory, eq(listingCategory.categoryId, category.id))
    .groupBy(category.id)
    .orderBy(asc(category.position), asc(category.name));
  return rows.map((r) => ({ ...toCategory(r.c), listingCount: r.listingCount }));
}

export async function getAdminOverview(): Promise<AdminOverviewDto> {
  const hasCover = exists(
    db
      .select({ one: sql`1` })
      .from(asset)
      .where(and(eq(asset.listingId, listing.id), eq(asset.role, "image"), eq(asset.status, "ready"))),
  );
  const hasLink = exists(db.select({ one: sql`1` }).from(listingLink).where(eq(listingLink.listingId, listing.id)));

  const [statusRows, [{ categories }], attentionRows, recent] = await Promise.all([
    db.select({ status: listing.status, total: count() }).from(listing).groupBy(listing.status),
    db.select({ categories: count() }).from(category),
    db
      .select({ id: listing.id, title: listing.title, status: listing.status, description: listing.description, hasCover, hasLink })
      .from(listing)
      .where(ne(listing.status, "archived"))
      .orderBy(desc(listing.updatedAt))
      .limit(200),
    listAdmin({ page: 1, limit: 6 }),
  ]);

  const counts = { all: 0, draft: 0, published: 0, archived: 0 };
  for (const r of statusRows) {
    counts[r.status] = r.total;
    counts.all += r.total;
  }

  const attention: AttentionItem[] = [];
  for (const r of attentionRows) {
    const missing: AttentionItem["missing"] = [];
    if (!r.hasCover) missing.push("cover");
    if (!r.hasLink) missing.push("link");
    if (!r.description.trim()) missing.push("description");
    if (missing.length) attention.push({ id: r.id, title: r.title, status: r.status, missing });
    if (attention.length === 8) break;
  }

  return { counts, categories, attention, recent: recent.items };
}
