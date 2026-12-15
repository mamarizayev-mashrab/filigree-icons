import { type Config, getDefaultConfig } from './config';
import {
  defaultFileIcon,
  defaultFolderIcon,
  iconPathPrefix,
  openSuffix,
  rootFolderIcon,
} from './constants';
import { fileIcons } from './icons/fileIcons';
import { folderIcons } from './icons/folderIcons';
import { languageIcons } from './icons/languageIcons';
import type { FileIcon, FolderIcon, LanguageIcon, Manifest } from './models';

export type IconSet = {
  files: FileIcon[];
  folders: FolderIcon[];
  languages: LanguageIcon[];
};

export const defaultIconSet: IconSet = {
  files: fileIcons,
  folders: folderIcons,
  languages: languageIcons,
};

export type ManifestOptions = {
  config?: Config;
  /** Ikonlar papkasining manifestga nisbatan yo'li, `/` bilan tugaydi. */
  iconBase?: string;
  icons?: IconSet;
};

/** `src` → `src`, `.src`, `_src`, `-src`, `__src__` */
export const expandFolderName = (name: string): string[] => {
  const n = name.toLowerCase();
  return [n, `.${n}`, `_${n}`, `-${n}`, `__${n}__`];
};

/** `*.ext` ko'rinishidagi kalitdan kengaytmani ajratadi, aks holda `undefined`. */
const extensionKey = (key: string): string | undefined => {
  const m = /^\*{1,2}\.(.+)$/.exec(key);
  return m ? m[1].toLowerCase() : undefined;
};

/** Papka bog'lamasi qiymati: `"src"` yoki `"folder-src"` → `"folder-src"`; `""`/`"folder"` → standart papka. */
export const folderIconName = (value: string): string => {
  const v = value.toLowerCase();
  if (v === '' || v === defaultFolderIcon) return defaultFolderIcon;
  return v.startsWith('folder-') ? v : `folder-${v}`;
};

/** Ikonlar ro'yxati va sozlamalardan VS Code manifestini yasaydi. */
export const generateManifest = ({
  config = getDefaultConfig(),
  iconBase = iconPathPrefix,
  icons = defaultIconSet,
}: ManifestOptions = {}): Manifest => {
  const manifest: Manifest = {
    iconDefinitions: {},
    file: defaultFileIcon,
    folderNames: {},
    folderNamesExpanded: {},
    fileExtensions: {},
    fileNames: {},
    languageIds: {},
    hidesExplorerArrows: config.hidesExplorerArrows,
  };

  const define = (name: string) => {
    manifest.iconDefinitions[name] = { iconPath: `${iconBase}${name}.svg` };
  };

  // --- Fayllar ---
  define(defaultFileIcon);
  const fileIconNames = new Set<string>([defaultFileIcon]);
  for (const icon of icons.files) {
    define(icon.name);
    fileIconNames.add(icon.name);
    for (const ext of icon.fileExtensions ?? []) {
      manifest.fileExtensions[ext.toLowerCase()] = icon.name;
    }
    for (const fileName of icon.fileNames ?? []) {
      manifest.fileNames[fileName.toLowerCase()] = icon.name;
    }
  }
  for (const icon of icons.languages) {
    if (!fileIconNames.has(icon.name)) continue;
    for (const id of icon.ids) manifest.languageIds[id] = icon.name;
  }

  // Foydalanuvchi bog'lamalari standartdan ustun turadi
  for (const [key, value] of Object.entries(config.files.associations)) {
    const name = value.toLowerCase();
    if (!fileIconNames.has(name)) continue;
    const ext = extensionKey(key);
    if (ext) manifest.fileExtensions[ext] = name;
    else manifest.fileNames[key.toLowerCase()] = name;
  }
  for (const [id, value] of Object.entries(config.languages.associations)) {
    const name = value.toLowerCase();
    if (fileIconNames.has(name)) manifest.languageIds[id] = name;
  }

  // --- Papkalar ---
  if (config.folders.theme === 'none') return manifest;

  const defineFolder = (name: string) => {
    define(name);
    define(name + openSuffix);
  };
  defineFolder(defaultFolderIcon);
  defineFolder(rootFolderIcon);
  manifest.folder = defaultFolderIcon;
  manifest.folderExpanded = defaultFolderIcon + openSuffix;
  manifest.rootFolder = rootFolderIcon;
  manifest.rootFolderExpanded = rootFolderIcon + openSuffix;

  const folderIconNamesSet = new Set(icons.folders.map((i) => i.name));
  const mapFolder = (folderName: string, iconName: string) => {
    manifest.folderNames[folderName] = iconName;
    manifest.folderNamesExpanded[folderName] = iconName + openSuffix;
  };

  if (config.folders.theme === 'specific') {
    for (const icon of icons.folders) {
      defineFolder(icon.name);
      for (const folderName of icon.folderNames.flatMap(expandFolderName)) {
        mapFolder(folderName, icon.name);
      }
    }
  }

  for (const [folderName, value] of Object.entries(config.folders.associations)) {
    const name = folderIconName(value);
    if (name !== defaultFolderIcon && !folderIconNamesSet.has(name)) continue;
    if (name !== defaultFolderIcon) defineFolder(name);
    mapFolder(folderName.toLowerCase(), name);
  }

  return manifest;
};

/** Sozlamalardagi noma'lum ikon nomlari (foydalanuvchiga ogohlantirish uchun). */
export const findUnknownAssociations = (
  config: Config,
  icons: IconSet = defaultIconSet
): string[] => {
  const files = new Set([defaultFileIcon, ...icons.files.map((i) => i.name)]);
  const folders = new Set([defaultFolderIcon, ...icons.folders.map((i) => i.name)]);
  const problems: string[] = [];
  for (const [k, v] of Object.entries(config.files.associations)) {
    if (!files.has(v.toLowerCase())) problems.push(`files.associations["${k}"]: "${v}"`);
  }
  for (const [k, v] of Object.entries(config.languages.associations)) {
    if (!files.has(v.toLowerCase())) problems.push(`languages.associations["${k}"]: "${v}"`);
  }
  for (const [k, v] of Object.entries(config.folders.associations)) {
    if (!folders.has(folderIconName(v))) problems.push(`folders.associations["${k}"]: "${v}"`);
  }
  return problems;
};
