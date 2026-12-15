/**
 * Sozlamalarga mos ikon mavzusini diskka yozadi. vscode'ga bog'liq emas (test qilsa bo'ladi).
 *
 * - Ranglar/shaffoflik/to'yinganlik standart bo'lsa: manifest paket bilan kelgan `icons/` ga ishora qiladi.
 * - Aks holda: ikonlar `dist/custom-<hash>/` ga qayta chiziladi. Yangi papka nomi = yangi yo'llar,
 *   shuning uchun VS Code eski (keshlangan) ikonlarni emas, yangilarini ko'rsatadi.
 * - Manifest faqat o'zgargan bo'lsa yoziladi; `_watch: true` tufayli VS Code uni o'zi qayta yuklaydi.
 */
import { existsSync } from 'node:fs';
import { mkdir, readdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { type Config, hash, isDefaultSvgOptions, svgOptions } from '../core/config';
import { iconPathPrefix, manifestFileName } from '../core/constants';
import { generateManifest } from '../core/generateManifest';
import { buildIcons } from '../design/buildIcons';

const CUSTOM_PREFIX = 'custom-';

export type WriteResult = {
  /** Manifest fayli qayta yozildimi. */
  manifestChanged: boolean;
  /** Ishlatilayotgan ikonlar papkasi (manifestga nisbatan). */
  iconBase: string;
};

export const writeTheme = async (extensionRoot: string, config: Config): Promise<WriteResult> => {
  const distDir = join(extensionRoot, 'dist');
  await mkdir(distDir, { recursive: true });

  const options = svgOptions(config);
  let iconBase = iconPathPrefix;
  let keepDir: string | undefined;

  if (!isDefaultSvgOptions(options)) {
    keepDir = `${CUSTOM_PREFIX}${hash(JSON.stringify(options))}`;
    iconBase = `./${keepDir}/`;
    const target = join(distDir, keepDir);
    if (!existsSync(target)) {
      // Avval vaqtinchalik papkaga yozib, keyin nomini o'zgartiramiz: yarim yozilgan papka qolmaydi
      const tmp = `${target}.tmp-${process.pid}`;
      await rm(tmp, { recursive: true, force: true });
      await mkdir(tmp, { recursive: true });
      for (const [name, svg] of buildIcons(options)) {
        await writeFile(join(tmp, `${name}.svg`), svg + '\n', 'utf8');
      }
      await rename(tmp, target);
    }
  }

  const manifest = generateManifest({ config, iconBase });
  const json = JSON.stringify(manifest, null, 2) + '\n';
  const manifestPath = join(distDir, manifestFileName);
  const current = existsSync(manifestPath) ? await readFile(manifestPath, 'utf8') : '';
  const manifestChanged = current !== json;
  if (manifestChanged) {
    await writeFile(manifestPath, json, 'utf8');
  }

  // Eski custom papkalarni manifest yangilangandan KEYIN o'chiramiz
  for (const entry of await readdir(distDir)) {
    if (entry.startsWith(CUSTOM_PREFIX) && entry !== keepDir) {
      await rm(join(distDir, entry), { recursive: true, force: true });
    }
  }

  return { manifestChanged, iconBase };
};
