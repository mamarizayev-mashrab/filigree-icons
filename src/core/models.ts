import type { FileNamePattern } from './patterns';

/**
 * Framework packs: their icons only apply when the pack is enabled. The order is the precedence:
 * when two enabled packs claim the same name, the later one wins (keep frameworks after the ones
 * they build on).
 */
export const iconPacks = [
  'angular',
  'nest',
  'react',
  'vue',
  'next',
  'nuxt',
  'svelte',
  'astro',
  'django',
  'rails',
  'laravel',
  'spring',
  'flutter',
  'redux',
] as const;
export type IconPack = (typeof iconPacks)[number];

/**
 * What an icon draws:
 * - `si:<slug>`: a brand logo from Simple Icons (`node_modules/simple-icons/icons/<slug>.svg`)
 * - `ms:<name>`: a Material Symbol, rounded and filled
 *   (`node_modules/@material-symbols/svg-400/rounded/<name>-fill.svg`)
 * - `tx:<text>`: a monogram tile with 1-3 characters, e.g. `tx:Zig`
 */
export type GlyphRef = `si:${string}` | `ms:${string}` | `tx:${string}`;

/** A file icon and the extensions and file names it applies to. */
export type FileIcon = {
  /** Icon name = `icons/<name>.svg`; lowercase kebab-case */
  name: string;
  glyph: GlyphRef;
  /** Main color as `#rrggbb` (as on a dark theme; light-theme variants are derived automatically) */
  color: string;
  /** Extensions without the leading dot, e.g. `['ts', 'd.ts']` */
  fileExtensions?: string[];
  /** Full file names, e.g. `['package.json']` */
  fileNames?: string[];
  /** File name patterns: `{ eslint: 'cosmiconfig' }` → `.eslintrc`, `eslint.config.js`, ... */
  patterns?: Record<string, FileNamePattern>;
  /** If set, the icon only applies when one of these packs is enabled, and overrides the defaults. */
  enabledFor?: IconPack[];
};

/** A folder icon. Names are expanded automatically to `.x`, `_x`, `-x`, `__x__` variants. */
export type FolderIcon = {
  /** Icon name = `icons/<name>.svg` and `icons/<name>-open.svg`; starts with `folder-` */
  name: string;
  /** Folder body color as `#rrggbb` */
  color: string;
  /** Symbol drawn on the folder (`ms:` or `si:`); omitted = plain folder */
  symbol?: GlyphRef;
  folderNames: string[];
  enabledFor?: IconPack[];
};

/** The associations VS Code lets a theme override for light themes. */
export type ManifestMaps = {
  file?: string;
  folder?: string;
  folderExpanded?: string;
  rootFolder?: string;
  rootFolderExpanded?: string;
  folderNames?: Record<string, string>;
  folderNamesExpanded?: Record<string, string>;
  rootFolderNames?: Record<string, string>;
  rootFolderNamesExpanded?: Record<string, string>;
  fileExtensions?: Record<string, string>;
  fileNames?: Record<string, string>;
  languageIds?: Record<string, string>;
};

/** VS Code file icon theme manifest (the parts we use). */
export type Manifest = {
  iconDefinitions: Record<string, { iconPath: string }>;
  file: string;
  /** Absent when `folders.theme = "none"`, so VS Code shows no folder icons. */
  folder?: string;
  folderExpanded?: string;
  rootFolder?: string;
  rootFolderExpanded?: string;
  folderNames: Record<string, string>;
  folderNamesExpanded: Record<string, string>;
  /** Workspace root folders by name (`rootFolders.associations`). */
  rootFolderNames?: Record<string, string>;
  rootFolderNamesExpanded?: Record<string, string>;
  fileExtensions: Record<string, string>;
  fileNames: Record<string, string>;
  languageIds: Record<string, string>;
  hidesExplorerArrows: boolean;
  /** Overrides for light themes (icons whose colors were adjusted for contrast). */
  light?: ManifestMaps;
};
