import type { FileNamePattern } from './patterns';

/** Framework packs: their icons only apply when the pack is enabled. */
export const iconPacks = ['angular', 'nest', 'react', 'vue'] as const;
export type IconPack = (typeof iconPacks)[number];

/** A file icon and the extensions and file names it applies to. */
export type FileIcon = {
  /** Icon name = `icons/<name>.svg` */
  name: string;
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
  /** Icon name = `icons/<name>.svg` and `icons/<name>-open.svg` */
  name: string;
  folderNames: string[];
  enabledFor?: IconPack[];
};

/** An icon for VS Code language IDs (e.g. `typescript`). */
export type LanguageIcon = {
  name: string;
  ids: string[];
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
  fileExtensions: Record<string, string>;
  fileNames: Record<string, string>;
  languageIds: Record<string, string>;
  hidesExplorerArrows: boolean;
};
