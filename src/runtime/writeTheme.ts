/**
 * Writes the icon theme for the current settings to disk. Independent of the vscode API (testable).
 *
 * - Default colors/opacity/saturation/no clones: the manifest points at the bundled `icons/`.
 * - Otherwise: icons are re-rendered into `dist/custom-<hash>/`. A new folder name means new paths,
 *   so VS Code shows the new icons instead of stale cached ones.
 * - The manifest is only written when it changed; thanks to `_watch: true` VS Code reloads it itself.
 */
import { existsSync } from 'node:fs';
import { mkdir, readdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { type Config, hash, isDefaultSvgOptions, svgOptions } from '../core/config';
import { iconPathPrefix, lightSuffix, manifestFileName } from '../core/constants';
import { generateManifest } from '../core/generateManifest';
import { customizeIcons } from './customize';

const CUSTOM_PREFIX = 'custom-';

export type WriteResult = {
  /** Whether the manifest file was rewritten. */
  manifestChanged: boolean;
  /** Icons folder in use (relative to the manifest). */
  iconBase: string;
};

/** Runs `task` for every item, at most `limit` at a time (thousands of small files). */
const eachLimited = async <T>(items: T[], limit: number, task: (item: T) => Promise<void>) => {
  let next = 0;
  const worker = async () => {
    while (next < items.length) await task(items[next++]);
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
};

/** All shipped icons: name → SVG. */
const readIcons = async (dir: string): Promise<Map<string, string>> => {
  const icons = new Map<string, string>();
  const files = (await readdir(dir)).filter((f) => f.endsWith('.svg'));
  await eachLimited(files, 64, async (file) => {
    icons.set(file.slice(0, -4), (await readFile(join(dir, file), 'utf8')).trim());
  });
  return icons;
};

export const writeTheme = async (extensionRoot: string, config: Config): Promise<WriteResult> => {
  const distDir = join(extensionRoot, 'dist');
  await mkdir(distDir, { recursive: true });

  const options = svgOptions(config);
  let iconBase = iconPathPrefix;
  let keepDir: string | undefined;
  let customIcons: Set<string> | undefined;

  if (!isDefaultSvgOptions(options)) {
    keepDir = `${CUSTOM_PREFIX}${hash(JSON.stringify(options))}`;
    iconBase = `./${keepDir}/`;
    const target = join(distDir, keepDir);
    if (!existsSync(target)) {
      // Write to a temp folder first, then rename: no half-written folder is ever visible
      const tmp = `${target}.tmp-${process.pid}`;
      await rm(tmp, { recursive: true, force: true });
      await mkdir(tmp, { recursive: true });
      // Only icons that differ from the shipped ones are written; the rest stay in icons/
      const shipped = await readIcons(join(extensionRoot, 'icons'));
      const changed = [...customizeIcons(shipped, options)].filter(([name, svg]) => shipped.get(name) !== svg);
      await eachLimited(changed, 64, ([name, svg]) => writeFile(join(tmp, `${name}.svg`), svg + '\n', 'utf8'));
      await rename(tmp, target);
    }
    customIcons = new Set((await readdir(target)).map((f) => f.replace(/\.svg$/, '')));
  }

  const names = (await readdir(join(extensionRoot, 'icons'))).map((f) => f.replace(/\.svg$/, ''));
  const lightVariants = new Set([...names, ...(customIcons ?? [])].filter((n) => n.endsWith(lightSuffix)));
  const manifest = generateManifest({ config, iconBase, customIcons, lightVariants });
  const json = JSON.stringify(manifest) + '\n';
  const manifestPath = join(distDir, manifestFileName);
  const current = existsSync(manifestPath) ? await readFile(manifestPath, 'utf8') : '';
  const manifestChanged = current !== json;
  if (manifestChanged) {
    await writeFile(manifestPath, json, 'utf8');
  }

  // Remove old custom folders only AFTER the manifest has been updated
  for (const entry of await readdir(distDir)) {
    if (entry.startsWith(CUSTOM_PREFIX) && entry !== keepDir) {
      await rm(join(distDir, entry), { recursive: true, force: true });
    }
  }

  return { manifestChanged, iconBase };
};
