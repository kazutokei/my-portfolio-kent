import sharp from 'sharp';
import { mkdir, readFile, stat, unlink, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = join(__dirname, '..');
const PUBLIC_DIR = join(ROOT_DIR, 'public');
const THUMBS_DIR = join(PUBLIC_DIR, 'thumbs');

const LARGE_BANNER_SVGS = [
  'adaptivehub_thumbnail',
  'adaptive-library_thumbnail',
  'name-draw_thumbnail',
];

function formatKB(bytes) {
  return `${(bytes / 1024).toFixed(1)} KB`;
}

async function extractGraphicFiles() {
  const dataFile = await readFile(join(ROOT_DIR, 'src', 'data', 'portfolioData.tsx'), 'utf8');
  const match = dataFile.match(/export const graphicFiles\s*=\s*\[([\s\S]*?)\];/);
  if (!match) {
    throw new Error('Could not find graphicFiles array in src/data/portfolioData.tsx');
  }
  const items = [];
  const strRegex = /"([^"]+)"/g;
  let m;
  while ((m = strRegex.exec(match[1])) !== null) {
    items.push(m[1]);
  }
  return items;
}

async function generateThumbnails(graphicFiles) {
  await mkdir(THUMBS_DIR, { recursive: true });
  let totalSource = 0;
  let totalThumbs = 0;
  let count = 0;

  for (const name of graphicFiles) {
    const srcPath = join(PUBLIC_DIR, `${name}.webp`);
    const outPath = join(THUMBS_DIR, `${name}.webp`);
    const srcStat = await stat(srcPath);
    const input = await readFile(srcPath);

    const thumbBuffer = await sharp(input)
      .resize(400, 400, { fit: 'cover', position: 'centre' })
      .webp({ quality: 74, effort: 5 })
      .toBuffer();

    await writeFile(outPath, thumbBuffer);
    totalSource += srcStat.size;
    totalThumbs += thumbBuffer.byteLength;
    count += 1;
  }

  console.log(
    `Thumbnails: generated ${count} x 400px WebP in public/thumbs/ — ` +
      `${formatKB(totalSource)} -> ${formatKB(totalThumbs)} (${((1 - totalThumbs / totalSource) * 100).toFixed(1)}% smaller)`
  );
}

async function convertBannerSvgs() {
  let totalSvg = 0;
  let totalWebp = 0;
  let totalAvif = 0;

  for (const name of LARGE_BANNER_SVGS) {
    const svgPath = join(PUBLIC_DIR, `${name}.svg`);
    let svgStat;
    try {
      svgStat = await stat(svgPath);
    } catch {
      console.log(`Skip ${name}.svg (already converted or missing)`);
      continue;
    }

    const svgBuffer = await readFile(svgPath);
    const base = sharp(svgBuffer, { density: 192 }).resize(1600, 640, {
      fit: 'contain',
      background: '#ffffff',
    });

    const webpBuffer = await base.clone().webp({ quality: 82, effort: 5 }).toBuffer();
    const avifBuffer = await base.clone().avif({ quality: 65, effort: 4 }).toBuffer();

    await writeFile(join(PUBLIC_DIR, `${name}.webp`), webpBuffer);
    await writeFile(join(PUBLIC_DIR, `${name}.avif`), avifBuffer);
    await unlink(svgPath);

    totalSvg += svgStat.size;
    totalWebp += webpBuffer.byteLength;
    totalAvif += avifBuffer.byteLength;

    console.log(
      `Banner ${name}.svg (${formatKB(svgStat.size)}) -> WebP ${formatKB(webpBuffer.byteLength)}, AVIF ${formatKB(avifBuffer.byteLength)}`
    );
  }

  if (totalSvg > 0) {
    console.log(
      `Banners total: ${formatKB(totalSvg)} -> WebP ${formatKB(totalWebp)} (${((1 - totalWebp / totalSvg) * 100).toFixed(1)}% saved), ` +
        `AVIF ${formatKB(totalAvif)} (${((1 - totalAvif / totalSvg) * 100).toFixed(1)}% saved)`
    );
  }
}

async function main() {
  const graphicFiles = await extractGraphicFiles();
  await generateThumbnails(graphicFiles);
  await convertBannerSvgs();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
