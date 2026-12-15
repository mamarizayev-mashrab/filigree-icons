/** Builds the `dist/piksel-icon-theme.json` manifest from the icon lists. */
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { manifestFileName } from '../core/constants';
import { generateManifest } from '../core/generateManifest';

const distDir = join(process.cwd(), 'dist');
const manifest = generateManifest();

await mkdir(distDir, { recursive: true });
await writeFile(join(distDir, manifestFileName), JSON.stringify(manifest, null, 2) + '\n', 'utf8');

console.log(
  `✔ dist/${manifestFileName}: ${Object.keys(manifest.iconDefinitions).length} icons, ` +
    `${Object.keys(manifest.fileExtensions).length} extensions, ` +
    `${Object.keys(manifest.fileNames).length} file names, ` +
    `${Object.keys(manifest.folderNames).length} folder names`
);
