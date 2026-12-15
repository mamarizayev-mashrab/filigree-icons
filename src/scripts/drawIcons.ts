/**
 * Dizayn jadvallaridan `icons/*.svg` fayllarini yasaydi.
 * Papkalar uchun yopiq va ochiq (`-open`) variant birga chiqariladi.
 */
import { mkdir, readdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { openSuffix } from '../core/constants';
import { fileDesigns } from '../design/fileDesigns';
import { folderDesigns } from '../design/folderDesigns';
import { renderFile, renderFolder } from '../design/render';

const iconsDir = join(process.cwd(), 'icons');

await mkdir(iconsDir, { recursive: true });

// Eski (endi jadvalda yo'q) ikonlar qolib ketmasligi uchun papkani tozalaymiz
for (const f of await readdir(iconsDir)) {
  if (f.endsWith('.svg')) await rm(join(iconsDir, f));
}

let count = 0;
const write = async (name: string, content: string) => {
  await writeFile(join(iconsDir, `${name}.svg`), content + '\n', 'utf8');
  count++;
};

for (const [name, design] of Object.entries(fileDesigns)) {
  await write(name, renderFile(design));
}
for (const [name, design] of Object.entries(folderDesigns)) {
  await write(name, renderFolder(design, false));
  await write(name + openSuffix, renderFolder(design, true));
}

console.log(`✔ ${count} ta SVG yasaldi → icons/`);
