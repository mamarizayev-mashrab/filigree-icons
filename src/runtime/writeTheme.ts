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
import { iconPathPrefix, manifestFileName } from '../core/constants';
import { generateManifest } from '../core/generateManifest';
import { buildIcons } from '../design/buildIcons';

const CUSTOM_PREFIX = 'custom-';

export type WriteResult = {
  /** Whether the manifest file was rewritten. */
  manifestChanged: boolean;
  /** Icons folder in use (relative to the manifest). */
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
      // Write to a temp folder first, then rename: no half-written folder is ever visible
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

  // Remove old custom folders only AFTER the manifest has been updated
  for (const entry of await readdir(distDir)) {
    if (entry.startsWith(CUSTOM_PREFIX) && entry !== keepDir) {
      await rm(join(distDir, entry), { recursive: true, force: true });
    }
  }

  return { manifestChanged, iconBase };
};
