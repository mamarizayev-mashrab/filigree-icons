import type { FileNamePattern } from './patterns';

/** Faqat tanlangan freymvork paketlari yoqilganda ishlaydigan ikonlar uchun. */
export const iconPacks = ['angular', 'nest', 'react', 'vue'] as const;
export type IconPack = (typeof iconPacks)[number];

/** Fayl ikoni: qaysi kengaytma va fayl nomlariga tegishli. */
export type FileIcon = {
  /** Ikon nomi = `icons/<name>.svg` */
  name: string;
  /** Nuqtasiz kengaytmalar, masalan `['ts', 'd.ts']` */
  fileExtensions?: string[];
  /** To'liq fayl nomlari, masalan `['package.json']` */
  fileNames?: string[];
  /** Fayl nomi naqshlari: `{ eslint: 'cosmiconfig' }` → `.eslintrc`, `eslint.config.js`, ... */
  patterns?: Record<string, FileNamePattern>;
  /** Berilsa, ikon faqat shu paketlardan biri yoqilganda ishlaydi va standartdan ustun turadi. */
  enabledFor?: IconPack[];
};

/** Papka ikoni. Nomlar avtomatik `.x`, `_x`, `-x`, `__x__` variantlari bilan kengaytiriladi. */
export type FolderIcon = {
  /** Ikon nomi = `icons/<name>.svg` va `icons/<name>-open.svg` */
  name: string;
  folderNames: string[];
  enabledFor?: IconPack[];
};

/** VS Code til ID'lari (masalan `typescript`) uchun ikon. */
export type LanguageIcon = {
  name: string;
  ids: string[];
};

/** VS Code file icon theme manifesti (kerakli qismi). */
export type Manifest = {
  iconDefinitions: Record<string, { iconPath: string }>;
  file: string;
  /** `folders.theme = "none"` bo'lsa yo'q — VS Code papka ikonini ko'rsatmaydi. */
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
