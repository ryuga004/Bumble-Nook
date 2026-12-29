import "dotenv/config";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { inArray } from "drizzle-orm";
import { closeDb, db, schema } from "../src/db";
import { putObject } from "../src/lib/storage";

const IMAGES = path.join(process.cwd(), "public", "images", "books");

const categories = [
  { slug: "coloring", name: "Coloring", position: 0 },
  { slug: "learning", name: "Learning", position: 1 },
  { slug: "games", name: "Games", position: 2 },
];

type SeedBook = {
  slug: string;
  title: string;
  description: string;
  ageMinMonths: number;
  ageMaxMonths: number;
  category: string;
  images: string[];
  samplePdf?: boolean;
};

const years = (n: number) => n * 12;

const books: SeedBook[] = [
  {
    slug: "cozy-woodland-friends",
    title: "Cozy Woodland Friends",
    description:
      "Forty-two gentle forest illustrations drawn with thick, steady outlines for preschool hands. Every page is printed single-sided on crisp white paper so crayons and washable markers never bleed through.",
    ageMinMonths: years(3),
    ageMaxMonths: years(5),
    category: "coloring",
    images: [
      "cozy-woodland-friends.webp",
      "cozy-woodland-friends-inside-coloring.webp",
      "cozy-woodland-friends-inside-activity.webp",
    ],
    samplePdf: true,
  },
  {
    slug: "little-sunny-abcs",
    title: "Little Sunny ABCs",
    description: "A bright first alphabet book with one big letter and one friendly picture on every page.",
    ageMinMonths: years(2),
    ageMaxMonths: years(4),
    category: "learning",
    images: ["little-sunny-abcs.webp"],
  },
  {
    slug: "garden-path-mazes",
    title: "Garden Path Mazes",
    description: "Wiggly garden mazes that grow a little trickier page by page, with helpers hiding along the way.",
    ageMinMonths: years(4),
    ageMaxMonths: years(6),
    category: "games",
    images: ["garden-path-mazes.webp"],
  },
  {
    slug: "friendly-ocean-pals",
    title: "Friendly Ocean Pals",
    description: "Smiling whales, turtles and crabs to colour, with roomy shapes made for little hands.",
    ageMinMonths: years(3),
    ageMaxMonths: years(5),
    category: "coloring",
    images: ["friendly-ocean-pals.webp"],
  },
  {
    slug: "pond-hop-counting",
    title: "Pond Hop Counting",
    description: "Hop along with the pond frogs and count from one to twenty with cheerful picture puzzles.",
    ageMinMonths: years(3),
    ageMaxMonths: years(5),
    category: "learning",
    images: ["pond-hop-counting.webp"],
  },
  {
    slug: "dino-seek-and-find",
    title: "Dino Seek and Find",
    description: "Busy dinosaur scenes packed with things to spot, count and talk about together.",
    ageMinMonths: years(4),
    ageMaxMonths: years(7),
    category: "games",
    images: ["dino-seek-and-find.webp"],
  },
];

function samplePdf(title: string): Uint8Array {
  const text = `${title} - free sample pages`.replace(/[()\\]/g, "");
  const stream = `BT /F1 24 Tf 72 720 Td (${text}) Tj ET`;
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>",
    `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
  ];
  let out = "%PDF-1.4\n";
  const offsets: number[] = [];
  objects.forEach((body, i) => {
    offsets.push(out.length);
    out += `${i + 1} 0 obj\n${body}\nendobj\n`;
  });
  const xref = out.length;
  out += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  out += offsets.map((o) => `${String(o).padStart(10, "0")} 00000 n \n`).join("");
  out += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return new TextEncoder().encode(out);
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

  for (const [index, book] of books.entries()) {
    if (skip.has(book.slug)) {
      console.log(`Skipped ${book.slug} (exists)`);
      continue;
    }
    const files = await Promise.all(
      book.images.map(async (name) => ({ name, bytes: new Uint8Array(await readFile(path.join(IMAGES, name))) })),
    );
    const pdf = book.samplePdf ? samplePdf(book.title) : null;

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
          publishedAt: new Date(Date.now() - index * 60_000),
        })
        .returning({ id: schema.listing.id });
      await tx.insert(schema.listingCategory).values({ listingId: row.id, categoryId: catId.get(book.category)! });
      await tx.insert(schema.listingLink).values({
        listingId: row.id,
        label: "Amazon",
        url: `https://www.amazon.com/s?k=${encodeURIComponent(book.title)}`,
      });
      for (const [position, file] of files.entries()) {
        const key = `seed/${book.slug}/${file.name}`;
        await tx.insert(schema.asset).values({
          listingId: row.id,
          role: "image",
          key,
          contentType: "image/webp",
          sizeBytes: file.bytes.byteLength,
          originalName: file.name,
          position,
          status: "ready",
        });
        await putObject(key, file.bytes, "image/webp");
      }
      if (pdf) {
        const key = `seed/${book.slug}/sample.pdf`;
        await tx.insert(schema.asset).values({
          listingId: row.id,
          role: "sample_pdf",
          key,
          contentType: "application/pdf",
          sizeBytes: pdf.byteLength,
          originalName: `${book.slug}-sample.pdf`,
          status: "ready",
        });
        await putObject(key, pdf, "application/pdf");
      }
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
