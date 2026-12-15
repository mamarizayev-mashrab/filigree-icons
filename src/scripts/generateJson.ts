/** Builds the `dist/piksel-icon-theme.json` manifest from the icon lists. */
import { mkdir, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { lightSuffix, manifestFileName } from '../core/constants';
import { generateManifest } from '../core/generateManifest';

const distDir = join(process.cwd(), 'dist');
const lightVariants = new Set(
  (await readdir(join(process.cwd(), 'icons')))
    .map((f) => f.replace(/\.svg$/, ''))
    .filter((n) => n.endsWith(lightSuffix)),
);
const manifest = generateManifest({ lightVariants });

await mkdir(distDir, { recursive: true });
await writeFile(join(distDir, manifestFileName), JSON.stringify(manifest) + '\n', 'utf8');

console.log(
  `✔ dist/${manifestFileName}: ${Object.keys(manifest.iconDefinitions).length} icons, ` +
    `${Object.keys(manifest.fileExtensions).length} extensions, ` +
    `${Object.keys(manifest.fileNames).length} file names, ` +
    `${Object.keys(manifest.folderNames).length} folder names`
);
