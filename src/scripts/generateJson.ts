/** Ikonlar ro'yxatidan `dist/piksel-icon-theme.json` manifestini yasaydi. */
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { manifestFileName } from '../core/constants';
import { generateManifest } from '../core/generateManifest';

const distDir = join(process.cwd(), 'dist');
const manifest = generateManifest();

await mkdir(distDir, { recursive: true });
await writeFile(join(distDir, manifestFileName), JSON.stringify(manifest, null, 2) + '\n', 'utf8');

console.log(
  `✔ dist/${manifestFileName}: ${Object.keys(manifest.iconDefinitions).length} ikon, ` +
    `${Object.keys(manifest.fileExtensions).length} kengaytma, ` +
    `${Object.keys(manifest.fileNames).length} fayl nomi, ` +
    `${Object.keys(manifest.folderNames).length} papka nomi`
);
