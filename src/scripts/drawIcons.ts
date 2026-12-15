/** Standart sozlamalar bilan `icons/*.svg` fayllarini yasaydi (paket bilan keladigan ikonlar). */
import { mkdir, readdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { buildIcons } from '../design/buildIcons';

const iconsDir = join(process.cwd(), 'icons');
await mkdir(iconsDir, { recursive: true });

// Jadvalda endi yo'q ikonlar qolib ketmasligi uchun papkani tozalaymiz
for (const f of await readdir(iconsDir)) {
  if (f.endsWith('.svg')) await rm(join(iconsDir, f));
}

const icons = buildIcons();
for (const [name, svg] of icons) {
  await writeFile(join(iconsDir, `${name}.svg`), svg + '\n', 'utf8');
}

console.log(`✔ ${icons.size} ta SVG yasaldi → icons/`);
