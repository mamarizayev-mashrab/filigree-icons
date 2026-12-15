/** Renders `icons/*.svg` with default settings (the icons shipped in the package). */
import { mkdir, readdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { buildIcons } from '../vector/buildIcons';

const iconsDir = join(process.cwd(), 'icons');
await mkdir(iconsDir, { recursive: true });

// Clear the folder so icons removed from the tables don't linger
for (const f of await readdir(iconsDir)) {
  if (f.endsWith('.svg')) await rm(join(iconsDir, f));
}

const icons = buildIcons();
for (const [name, svg] of icons) {
  await writeFile(join(iconsDir, `${name}.svg`), svg + '\n', 'utf8');
}

console.log(`✔ ${icons.size} SVGs written → icons/`);
