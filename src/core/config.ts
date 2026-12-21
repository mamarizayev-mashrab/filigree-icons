/** User settings (`filigree-icons.*`). Independent of the vscode API. */

import { type IconPack, iconPacks } from './models';

export type FolderTheme = 'specific' | 'classic' | 'none';
export const folderThemes: readonly FolderTheme[] = ['specific', 'classic', 'none'];

export type Associations = Record<string, string>;

/** A user clone: an existing icon (`base`) in another color, with its own names. */
export type FileClone = {
  name: string;
  base: string;
  color: string;
  fileExtensions: string[];
  fileNames: string[];
};
export type FolderClone = { name: string; base: string; color: string; folderNames: string[] };

/** Clone icon names (prefixed so they never collide with built-in icons). */
export const fileCloneIconName = (name: string) => `clone-${name}`;
export const folderCloneIconName = (name: string) => `folder-clone-${name}`;

/** An association value that points at the user's own SVG file instead of naming an icon. */
export const isSvgPath = (value: string): boolean => /\.svg$/i.test(value.trim());

/** Icon name of a user SVG (stable for the same path). Folder icons keep the `folder-` prefix. */
export const userIconName = (path: string, folder: boolean): string =>
  `${folder ? 'folder-user-' : 'user-'}${hash(path.trim())}`;

export type Config = {
  folders: { theme: FolderTheme; color: string; associations: Associations; customClones: FolderClone[] };
  rootFolders: { color: string; associations: Associations };
  files: { color: string; associations: Associations; customClones: FileClone[] };
  activeIconPacks: IconPack[];
  languages: { associations: Associations };
  opacity: number;
  saturation: number;
  hidesExplorerArrows: boolean;
  /** Suggest the icon packs of the frameworks found in the opened project. */
  projectDetection: boolean;
};

export const DEFAULT_FILE_COLOR = '#90a4ae'; // blue-grey 300
export const DEFAULT_FOLDER_COLOR = '#90a4ae'; // blue-grey 300
export const DEFAULT_ROOT_FOLDER_COLOR = '#78909c'; // blue-grey 400

export const getDefaultConfig = (): Config => ({
  folders: { theme: 'specific', color: DEFAULT_FOLDER_COLOR, associations: {}, customClones: [] },
  rootFolders: { color: DEFAULT_ROOT_FOLDER_COLOR, associations: {} },
  files: { color: DEFAULT_FILE_COLOR, associations: {}, customClones: [] },
  activeIconPacks: [],
  languages: { associations: {} },
  opacity: 1,
  saturation: 1,
  hidesExplorerArrows: false,
  projectDetection: true,
});

const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

export const isHexColor = (v: unknown): v is string => typeof v === 'string' && HEX.test(v);

/** `#abc` → `#aabbcc`, lowercase. */
export const normalizeHex = (hex: string): string => {
  const h = hex.toLowerCase();
  return h.length === 4 ? `#${h[1]}${h[1]}${h[2]}${h[2]}${h[3]}${h[3]}` : h;
};

const color = (v: unknown, fallback: string) => (isHexColor(v) ? normalizeHex(v) : fallback);

const unit = (v: unknown, fallback: number) =>
  typeof v === 'number' && Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : fallback;

const associations = (v: unknown): Associations => {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return {};
  const out: Associations = {};
  for (const [k, val] of Object.entries(v)) {
    if (typeof val === 'string' && k.trim()) out[k.trim()] = val.trim();
  }
  return out;
};

const strings = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string' && x.trim() !== '').map((x) => x.trim()) : [];

const CLONE_NAME = /^[a-z0-9][a-z0-9-]*$/;

/** Shared part of a clone; `undefined` if invalid (the clone is ignored). */
const cloneBase = (v: unknown) => {
  if (!v || typeof v !== 'object') return undefined;
  const o = v as Record<string, unknown>;
  const name = typeof o.name === 'string' ? o.name.trim().toLowerCase() : '';
  const base = typeof o.base === 'string' ? o.base.trim().toLowerCase() : '';
  if (!CLONE_NAME.test(name) || !base || !isHexColor(o.color)) return undefined;
  return { o, name, base, color: normalizeHex(o.color) };
};

const unique = <T extends { name: string }>(items: (T | undefined)[]): T[] => {
  const seen = new Set<string>();
  return items.filter((i): i is T => !!i && !seen.has(i.name) && !!seen.add(i.name));
};

const fileClones = (v: unknown): FileClone[] =>
  Array.isArray(v)
    ? unique(
        v.map((item) => {
          const c = cloneBase(item);
          if (!c) return undefined;
          const fileExtensions = strings(c.o.fileExtensions).map((e) => e.replace(/^\./, ''));
          return { name: c.name, base: c.base, color: c.color, fileExtensions, fileNames: strings(c.o.fileNames) };
        })
      )
    : [];

const folderClones = (v: unknown): FolderClone[] =>
  Array.isArray(v)
    ? unique(
        v.map((item) => {
          const c = cloneBase(item);
          return c && { name: c.name, base: c.base, color: c.color, folderNames: strings(c.o.folderNames) };
        })
      )
    : [];

const packs = (v: unknown): IconPack[] =>
  Array.isArray(v) ? iconPacks.filter((p) => v.includes(p)) : [];

/** Builds a complete, valid `Config` from any (possibly invalid) raw values. */
export const normalizeConfig = (raw: Partial<Record<string, unknown>> = {}): Config => {
  const d = getDefaultConfig();
  const get = (key: string) => raw[key];
  const theme = get('folders.theme');
  return {
    folders: {
      theme: folderThemes.includes(theme as FolderTheme) ? (theme as FolderTheme) : d.folders.theme,
      color: color(get('folders.color'), d.folders.color),
      associations: associations(get('folders.associations')),
      customClones: folderClones(get('folders.customClones')),
    },
    rootFolders: {
      color: color(get('rootFolders.color'), d.rootFolders.color),
      associations: associations(get('rootFolders.associations')),
    },
    files: {
      color: color(get('files.color'), d.files.color),
      associations: associations(get('files.associations')),
      customClones: fileClones(get('files.customClones')),
    },
    activeIconPacks: packs(get('activeIconPacks')),
    languages: { associations: associations(get('languages.associations')) },
    opacity: unit(get('opacity'), d.opacity),
    saturation: unit(get('saturation'), d.saturation),
    hidesExplorerArrows: get('hidesExplorerArrows') === true,
    projectDetection: get('projectDetection') !== false,
  };
};

/** Setting keys (the part after `filigree-icons.` in package.json). */
export const configKeys = [
  'folders.theme',
  'folders.color',
  'folders.associations',
  'rootFolders.color',
  'rootFolders.associations',
  'files.color',
  'files.associations',
  'languages.associations',
  'files.customClones',
  'folders.customClones',
  'activeIconPacks',
  'opacity',
  'saturation',
  'hidesExplorerArrows',
  'projectDetection',
] as const;

/**
 * Settings a workspace may override. All others are user-level only (`"scope": "application"`):
 * the generated theme is shared by every VS Code window, so a per-workspace value would make the
 * windows overwrite each other's icons.
 */
export const windowScopedKeys: readonly (typeof configKeys)[number][] = ['projectDetection'];

/** The part that affects how SVGs look (colors, opacity, saturation, clones). */
export const svgOptions = (c: Config) => ({
  fileColor: c.files.color,
  folderColor: c.folders.color,
  rootFolderColor: c.rootFolders.color,
  opacity: c.opacity,
  saturation: c.saturation,
  fileClones: c.files.customClones.map(({ name, base, color }) => ({ name, base, color })),
  folderClones: c.folders.customClones.map(({ name, base, color }) => ({ name, base, color })),
});

export type SvgOptions = ReturnType<typeof svgOptions>;

export const isDefaultSvgOptions = (o: SvgOptions): boolean =>
  JSON.stringify(o) === JSON.stringify(svgOptions(getDefaultConfig()));

/** Short, stable hash (FNV-1a, 32-bit, hex). */
export const hash = (value: string): string => {
  let h = 0x811c9dc5;
  for (let i = 0; i < value.length; i++) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
};
