import "dotenv/config";
import { inArray } from "drizzle-orm";
import sharp from "sharp";
import { closeDb, db, schema } from "../src/db";
import { putObject } from "../src/lib/storage";

const categories = [
  { slug: "coloring", name: "Coloring", position: 0 },
  { slug: "learning", name: "Learning", position: 1 },
  { slug: "games", name: "Games", position: 2 },
];

const books = [
  {
    slug: "buzzy-bee-coloring-book",
    title: "Buzzy Bee Coloring Book",
    description: "Sample coloring book with garden scenes and friendly bees.",
    ageMinMonths: 24,
    ageMaxMonths: 60,
    category: "coloring",
    color: "#f5c542",
  },
  {
    slug: "my-first-abc",
    title: "My First ABC",
    description: "Sample learning book that introduces letters with pictures.",
    ageMinMonths: 36,
    ageMaxMonths: 72,
    category: "learning",
    color: "#7cc6a4",
  },
  {
    slug: "puzzle-party",
    title: "Puzzle Party",
    description: "Sample activity book with mazes, dot-to-dot and spot the difference.",
    ageMinMonths: 60,
    ageMaxMonths: 96,
    category: "games",
    color: "#8fa8e8",
  },
];

async function cover(title: string, color: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800"><rect width="100%" height="100%" fill="${color}"/><text x="50%" y="50%" font-family="sans-serif" font-size="40" fill="#22304A" text-anchor="middle">${title}</text></svg>`;
  return new Uint8Array(await sharp(Buffer.from(svg)).png().toBuffer());
}

async function main() {
  await db.insert(schema.category).values(categories).onConflictDoNothing({ target: schema.category.slug });
  const cats = await db.select().from(schema.category);
  const catId = new Map(cats.map((c) => [c.slug, c.id]));

  const existing = await db
    .select({ slug: schema.listing.slug })
    .from(schema.listing)
    .where(inArray(schema.listing.slug, books.map((b) => b.slug)));
  const skip = new Set(existing.map((e) => e.slug));

  for (const book of books) {
    if (skip.has(book.slug)) {
      console.log(`Skipped ${book.slug} (exists)`);
      continue;
    }
    const png = await cover(book.title, book.color);
    await db.transaction(async (tx) => {
      const [row] = await tx
        .insert(schema.listing)
        .values({
          type: "book",
          slug: book.slug,
          title: book.title,
          description: book.description,
          ageMinMonths: book.ageMinMonths,
          ageMaxMonths: book.ageMaxMonths,
          status: "published",
          publishedAt: new Date(),
        })
        .returning({ id: schema.listing.id });
      await tx.insert(schema.listingCategory).values({ listingId: row.id, categoryId: catId.get(book.category)! });
      await tx.insert(schema.listingLink).values({
        listingId: row.id,
        label: "Amazon",
        url: `https://www.amazon.com/s?k=${encodeURIComponent(book.title)}`,
      });
      const [asset] = await tx
        .insert(schema.asset)
        .values({
          listingId: row.id,
          role: "image",
          key: `seed/${book.slug}/cover.png`,
          contentType: "image/png",
          sizeBytes: png.byteLength,
          originalName: "cover.png",
          status: "ready",
        })
        .returning({ key: schema.asset.key });
      await putObject(asset.key, png, "image/png");
    });
    console.log(`Seeded ${book.slug}`);
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(closeDb);
