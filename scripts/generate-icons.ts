import { mkdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const OUT = path.join(process.cwd(), "public", "icons");
const INK = "#22304A";
const CREAM = "#FFFBF0";

function svg(size: number, padding: number) {
  const r = (size - padding * 2) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">
<rect width="100%" height="100%" fill="${INK}"/>
<circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="${CREAM}"/>
<text x="50%" y="50%" dy="0.35em" text-anchor="middle" font-family="sans-serif" font-weight="700" font-size="${r * 1.1}" fill="${INK}">B</text>
</svg>`;
}

async function write(name: string, size: number, padding: number) {
  await sharp(Buffer.from(svg(size, padding))).png().toFile(path.join(OUT, name));
  console.log(`Wrote public/icons/${name}`);
}

async function main() {
  await mkdir(OUT, { recursive: true });
  await write("icon-192.png", 192, 16);
  await write("icon-512.png", 512, 40);
  await write("maskable-512.png", 512, 110);
  await write("apple-touch-icon.png", 180, 14);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
