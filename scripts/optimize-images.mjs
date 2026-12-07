/**
 * Оптимизация изображений.
 *
 * Берёт все исходники из /photos (jpg, jpeg, png, webp, avif, tif)
 * и создаёт в /public/images набор WebP той же структуры:
 *   photos/products/obj-001-1.jpg → public/images/products/obj-001-1-{640,1280,1920}.webp
 *
 * Компонент <Media> на сайте подключает эти размеры через srcset,
 * поэтому для замены фотографии достаточно положить файл с тем же
 * именем в /photos и выполнить: npm run images
 */
import sharp from 'sharp';
import fs from 'node:fs/promises';
import path from 'node:path';

const SRC = path.resolve('photos');
const OUT = path.resolve('public/images');
const WIDTHS = [640, 1280, 1920];
const EXT = /\.(jpe?g|png|webp|avif|tiff?)$/i;
const force = process.argv.includes('--force');

async function* walk(dir) {
  for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(p);
    else if (EXT.test(entry.name)) yield p;
  }
}

let done = 0;
let skipped = 0;
for await (const file of walk(SRC)) {
  const rel = path.relative(SRC, file).replace(EXT, '');
  const srcStat = await fs.stat(file);
  const meta = await sharp(file).metadata();
  for (const w of WIDTHS) {
    const out = path.join(OUT, `${rel}-${w}.webp`);
    try {
      const st = await fs.stat(out);
      if (!force && st.mtimeMs >= srcStat.mtimeMs) { skipped++; continue; }
    } catch { /* нет файла — создаём */ }
    await fs.mkdir(path.dirname(out), { recursive: true });
    await sharp(file)
      .rotate()
      .resize({ width: Math.min(w, meta.width ?? w), withoutEnlargement: true })
      .webp({ quality: w > 1000 ? 74 : 78, effort: 5 })
      .toFile(out);
    done++;
  }
}
console.log(`WebP: создано ${done}, без изменений ${skipped} → /public/images`);
