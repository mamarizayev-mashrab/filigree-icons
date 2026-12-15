/** Foydalanuvchi sozlamalari (`piksel-icon-theme.*`). vscode'ga bog'liq emas. */

export type FolderTheme = 'specific' | 'classic' | 'none';
export const folderThemes: readonly FolderTheme[] = ['specific', 'classic', 'none'];

export type Associations = Record<string, string>;

export type Config = {
  folders: { theme: FolderTheme; color: string; associations: Associations };
  rootFolders: { color: string };
  files: { color: string; associations: Associations };
  languages: { associations: Associations };
  opacity: number;
  saturation: number;
  hidesExplorerArrows: boolean;
};

export const DEFAULT_FILE_COLOR = '#90a4ae'; // blue-grey 300
export const DEFAULT_FOLDER_COLOR = '#90a4ae'; // blue-grey 300
export const DEFAULT_ROOT_FOLDER_COLOR = '#78909c'; // blue-grey 400

export const getDefaultConfig = (): Config => ({
  folders: { theme: 'specific', color: DEFAULT_FOLDER_COLOR, associations: {} },
  rootFolders: { color: DEFAULT_ROOT_FOLDER_COLOR },
  files: { color: DEFAULT_FILE_COLOR, associations: {} },
  languages: { associations: {} },
  opacity: 1,
  saturation: 1,
  hidesExplorerArrows: false,
});

const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

export const isHexColor = (v: unknown): v is string => typeof v === 'string' && HEX.test(v);

/** `#abc` → `#aabbcc`, kichik harfda. */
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

/** Har qanday (ehtimol noto'g'ri) qiymatdan to'liq va to'g'ri `Config` yasaydi. */
export const normalizeConfig = (raw: Partial<Record<string, unknown>> = {}): Config => {
  const d = getDefaultConfig();
  const get = (key: string) => raw[key];
  const theme = get('folders.theme');
  return {
    folders: {
      theme: folderThemes.includes(theme as FolderTheme) ? (theme as FolderTheme) : d.folders.theme,
      color: color(get('folders.color'), d.folders.color),
      associations: associations(get('folders.associations')),
    },
    rootFolders: { color: color(get('rootFolders.color'), d.rootFolders.color) },
    files: {
      color: color(get('files.color'), d.files.color),
      associations: associations(get('files.associations')),
    },
    languages: { associations: associations(get('languages.associations')) },
    opacity: unit(get('opacity'), d.opacity),
    saturation: unit(get('saturation'), d.saturation),
    hidesExplorerArrows: get('hidesExplorerArrows') === true,
  };
};

/** Sozlamalar kalitlari (package.json dagi `piksel-icon-theme.` dan keyingi qism). */
export const configKeys = [
  'folders.theme',
  'folders.color',
  'folders.associations',
  'rootFolders.color',
  'files.color',
  'files.associations',
  'languages.associations',
  'opacity',
  'saturation',
  'hidesExplorerArrows',
] as const;

/** SVG ko'rinishiga ta'sir qiladigan qism (ranglar, shaffoflik, to'yinganlik). */
export const svgOptions = (c: Config) => ({
  fileColor: c.files.color,
  folderColor: c.folders.color,
  rootFolderColor: c.rootFolders.color,
  opacity: c.opacity,
  saturation: c.saturation,
});

export type SvgOptions = ReturnType<typeof svgOptions>;

export const isDefaultSvgOptions = (o: SvgOptions): boolean => {
  const d = svgOptions(getDefaultConfig());
  return (Object.keys(d) as (keyof SvgOptions)[]).every((k) => d[k] === o[k]);
};

/** Qisqa, barqaror hash (FNV-1a, 32-bit, hex). */
export const hash = (value: string): string => {
  let h = 0x811c9dc5;
  for (let i = 0; i < value.length; i++) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
};
