/** Fayl ikoni: qaysi kengaytma va fayl nomlariga tegishli. */
export type FileIcon = {
  /** Ikon nomi = `icons/<name>.svg` */
  name: string;
  /** Nuqtasiz kengaytmalar, masalan `['ts', 'd.ts']` */
  fileExtensions?: string[];
  /** To'liq fayl nomlari, masalan `['package.json']` */
  fileNames?: string[];
};

/** Papka ikoni. Nomlar avtomatik `.x`, `_x`, `-x`, `__x__` variantlari bilan kengaytiriladi. */
export type FolderIcon = {
  /** Ikon nomi = `icons/<name>.svg` va `icons/<name>-open.svg` */
  name: string;
  folderNames: string[];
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
