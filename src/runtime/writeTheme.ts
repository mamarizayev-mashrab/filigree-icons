/**
 * Writes the icon theme for the current settings to disk. Independent of the vscode API (testable).
 *
 * - Default colors/opacity/saturation/no clones: the manifest points at the bundled `icons/`.
 * - Otherwise: icons are re-rendered into `dist/custom-<hash>/`. A new folder name means new paths,
 *   so VS Code shows the new icons instead of stale cached ones.
 * - The manifest is only written when it changed; thanks to `_watch: true` VS Code reloads it itself.
 */
import { randomBytes } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, readdir, readFile, rename, rm, stat, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { isAbsolute, join } from 'node:path';
import { type Config, hash, isDefaultSvgOptions, isSvgPath, svgOptions, userIconName } from '../core/config';
import { iconPathPrefix, lightSuffix, manifestFileName, openSuffix } from '../core/constants';
import { generateManifest } from '../core/generateManifest';
import { customizeIcons } from './customize';

const CUSTOM_PREFIX = 'custom-';
const USER_PREFIX = 'user-';
/** Larger files are not icons: they would slow down every VS Code window. */
const MAX_USER_SVG_BYTES = 256 * 1024;

export type WriteResult = {
  /** Whether the manifest file was rewritten. */
  manifestChanged: boolean;
  /** Icons folder in use (relative to the manifest). */
  iconBase: string;
  /** User SVG files that could not be used, with the reason. */
  problems: string[];
};

/** `~/icons/a.svg` → absolute path; relative paths are not allowed (relative to what?). */
const resolveUserPath = (value: string): string | undefined => {
  const v = value.trim();
  const p = v === '~' || v.startsWith('~/') || v.startsWith('~\\') ? join(homedir(), v.slice(1)) : v;
  return isAbsolute(p) ? p : undefined;
};

const readUserSvg = async (path: string): Promise<string> => {
  const text = (await readFile(path, 'utf8')).trim();
  if (Buffer.byteLength(text) > MAX_USER_SVG_BYTES) throw new Error('larger than 256 KB');
  if (!/<svg[\s>]/i.test(text)) throw new Error('not an SVG file');
  return text;
};

/**
 * The user's own SVG icons from the associations: name → SVG. A folder icon also gets its open
 * variant, from `<name>-open.svg` next to it if that exists, otherwise the same picture.
 */
const collectUserIcons = async (config: Config, problems: string[]): Promise<Map<string, string>> => {
  const icons = new Map<string, string>();
  const sources: [string, boolean][] = [
    ...Object.values(config.files.associations).map((v): [string, boolean] => [v, false]),
    ...Object.values(config.languages.associations).map((v): [string, boolean] => [v, false]),
    ...Object.values(config.folders.associations).map((v): [string, boolean] => [v, true]),
    ...Object.values(config.rootFolders.associations).map((v): [string, boolean] => [v, true]),
  ];
  for (const [value, folder] of sources) {
    if (!isSvgPath(value)) continue;
    const name = userIconName(value, folder);
    if (icons.has(name)) continue;
    const path = resolveUserPath(value);
    if (!path) {
      problems.push(`"${value}": use an absolute path or one starting with ~/`);
      continue;
    }
    try {
      icons.set(name, await readUserSvg(path));
      if (folder) {
        const openPath = path.replace(/\.svg$/i, '-open.svg');
        icons.set(name + openSuffix, existsSync(openPath) ? await readUserSvg(openPath) : icons.get(name)!);
      }
    } catch (error) {
      problems.push(`"${value}": ${error instanceof Error ? error.message : String(error)}`);
    }
  }
  return icons;
};

/** Runs `task` for every item, at most `limit` at a time (thousands of small files). */
const eachLimited = async <T>(items: T[], limit: number, task: (item: T) => Promise<void>) => {
  let next = 0;
  const worker = async () => {
    while (next < items.length) await task(items[next++]);
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
};

const TMP_MARKER = '.tmp-';
/** A temp folder older than this belongs to a window that crashed mid-write: safe to remove. */
const STALE_TMP_MS = 10 * 60 * 1000;

/**
 * Creates `target` with the files `fill` writes, atomically: written into a temp folder first, then
 * renamed, so no half-written folder is ever visible. Several windows may build the same folder at
 * once; when another one wins the rename, its (identical, content-addressed) folder is kept.
 */
const writeDirAtomically = async (target: string, fill: (dir: string) => Promise<void>) => {
  if (existsSync(target)) return;
  const tmp = `${target}${TMP_MARKER}${process.pid}-${randomBytes(4).toString('hex')}`;
  await mkdir(tmp, { recursive: true });
  try {
    await fill(tmp);
    await rename(tmp, target);
  } catch (error) {
    await rm(tmp, { recursive: true, force: true });
    if (!existsSync(target)) throw error;
  }
};

/**
 * Whether a `dist/` entry is an old icons folder to delete. Temp folders may still be written by
 * another window (or another write in this one), so only stale ones go.
 */
const isObsolete = async (distDir: string, entry: string, keep: (string | undefined)[]): Promise<boolean> => {
  if (!entry.startsWith(CUSTOM_PREFIX) && !entry.startsWith(USER_PREFIX)) return false;
  if (!entry.includes(TMP_MARKER)) return !keep.includes(entry);
  try {
    return Date.now() - (await stat(join(distDir, entry))).mtimeMs > STALE_TMP_MS;
  } catch {
    return false;
  }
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
    await writeDirAtomically(target, async (tmp) => {
      // Only icons that differ from the shipped ones are written; the rest stay in icons/
      const shipped = await readIcons(join(extensionRoot, 'icons'));
      const changed = [...customizeIcons(shipped, options)].filter(([name, svg]) => shipped.get(name) !== svg);
      await eachLimited(changed, 64, ([name, svg]) => writeFile(join(tmp, `${name}.svg`), svg + '\n', 'utf8'));
    });
    customIcons = new Set((await readdir(target)).map((f) => f.replace(/\.svg$/, '')));
  }

  // The user's own SVGs: copied into a folder named after their content, so an edited file
  // gets a new path and VS Code shows it instead of a cached copy
  const problems: string[] = [];
  const userIcons = await collectUserIcons(config, problems);
  let userDir: string | undefined;
  if (userIcons.size) {
    userDir = `${USER_PREFIX}${hash(JSON.stringify([...userIcons].sort()))}`;
    await writeDirAtomically(join(distDir, userDir), async (tmp) => {
      for (const [name, svg] of userIcons) await writeFile(join(tmp, `${name}.svg`), svg + '\n', 'utf8');
    });
  }

  const names = (await readdir(join(extensionRoot, 'icons'))).map((f) => f.replace(/\.svg$/, ''));
  const lightVariants = new Set([...names, ...(customIcons ?? [])].filter((n) => n.endsWith(lightSuffix)));
  const manifest = generateManifest({
    config,
    iconBase,
    customIcons,
    lightVariants,
    userIcons: new Set(userIcons.keys()),
    userIconBase: userDir ? `./${userDir}/` : undefined,
  });
  const json = JSON.stringify(manifest) + '\n';
  const manifestPath = join(distDir, manifestFileName);
  const current = existsSync(manifestPath) ? await readFile(manifestPath, 'utf8') : '';
  const manifestChanged = current !== json;
  if (manifestChanged) {
    await writeFile(manifestPath, json, 'utf8');
  }

  // Remove old custom folders only AFTER the manifest has been updated
  for (const entry of await readdir(distDir)) {
    if (await isObsolete(distDir, entry, [keepDir, userDir])) {
      await rm(join(distDir, entry), { recursive: true, force: true });
    }
  }

  return { manifestChanged, iconBase, problems };
};
