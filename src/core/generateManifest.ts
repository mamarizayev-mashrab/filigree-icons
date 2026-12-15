import {
  type Config,
  type FileClone,
  type FolderClone,
  fileCloneIconName,
  folderCloneIconName,
  getDefaultConfig,
} from './config';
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
import type { FileIcon, FolderIcon, IconPack, LanguageIcon, Manifest } from './models';
import { expandPatterns } from './patterns';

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

/** Ikon egallaydigan barcha fayl nomlari (to'g'ridan-to'g'ri + naqshlardan). */
export const fileNamesOf = (icon: FileIcon): string[] => [
  ...(icon.fileNames ?? []),
  ...expandPatterns(icon.patterns),
];

/** `*.ext` ko'rinishidagi kalitdan kengaytmani ajratadi, aks holda `undefined`. */
const extensionKey = (key: string): string | undefined => {
  const m = /^\*{1,2}\.(.+)$/.exec(key);
  return m ? m[1].toLowerCase() : undefined;
};

/** Papka nomi qiymati: `"src"` yoki `"folder-src"` → `"folder-src"`; `""`/`"folder"` → standart papka. */
export const folderIconName = (value: string): string => {
  const v = value.toLowerCase();
  if (v === '' || v === defaultFolderIcon) return defaultFolderIcon;
  return v.startsWith('folder-') ? v : `folder-${v}`;
};

/** Paket bo'yicha filtr: oddiy ikonlar har doim, paket ikonlari faqat paket yoqilganda. */
const isActive = (icon: { enabledFor?: IconPack[] }, packs: IconPack[]) =>
  !icon.enabledFor || icon.enabledFor.some((p) => packs.includes(p));

/** Oddiy ikonlar birinchi, paket ikonlari keyin — shunda paketlar standartdan ustun turadi. */
const ordered = <T extends { enabledFor?: IconPack[] }>(icons: T[], packs: IconPack[]): T[] => [
  ...icons.filter((i) => !i.enabledFor),
  ...icons.filter((i) => i.enabledFor && isActive(i, packs)),
];

const fileIconNameSet = (icons: IconSet) => new Set([defaultFileIcon, ...icons.files.map((i) => i.name)]);
const folderIconNameSet = (icons: IconSet) =>
  new Set([defaultFolderIcon, rootFolderIcon, ...icons.folders.map((i) => i.name)]);

/** Clone asosi mavjud ikonmi; bo'lsa uning nomi. */
export const fileCloneBase = (clone: Pick<FileClone, 'base'>, icons: IconSet = defaultIconSet) =>
  fileIconNameSet(icons).has(clone.base) ? clone.base : undefined;

export const folderCloneBase = (clone: Pick<FolderClone, 'base'>, icons: IconSet = defaultIconSet) => {
  const name = clone.base === 'root' ? rootFolderIcon : folderIconName(clone.base);
  return folderIconNameSet(icons).has(name) ? name : undefined;
};

/** Ikonlar ro'yxati va sozlamalardan VS Code manifestini yasaydi. */
export const generateManifest = ({
  config = getDefaultConfig(),
  iconBase = iconPathPrefix,
  icons = defaultIconSet,
}: ManifestOptions = {}): Manifest => {
  const packs = config.activeIconPacks;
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
  const mapFile = (icon: FileIcon) => {
    define(icon.name);
    for (const ext of icon.fileExtensions ?? []) manifest.fileExtensions[ext.toLowerCase()] = icon.name;
    for (const fileName of fileNamesOf(icon)) manifest.fileNames[fileName.toLowerCase()] = icon.name;
  };

  define(defaultFileIcon);
  const usableFiles = new Set([defaultFileIcon]);
  for (const icon of ordered(icons.files, packs)) {
    mapFile(icon);
    usableFiles.add(icon.name);
  }
  for (const icon of icons.languages) {
    if (!usableFiles.has(icon.name)) continue;
    for (const id of icon.ids) manifest.languageIds[id] = icon.name;
  }

  // Foydalanuvchi clone'lari paketlardan ham ustun
  for (const clone of config.files.customClones) {
    if (!fileCloneBase(clone, icons)) continue;
    const name = fileCloneIconName(clone.name);
    mapFile({ name, fileExtensions: clone.fileExtensions, fileNames: clone.fileNames });
    usableFiles.add(name);
  }

  // Bog'lamalar hammasidan ustun. O'chiq paketdagi ikonni ham tanlasa bo'ladi.
  const knownFiles = new Set([...fileIconNameSet(icons), ...usableFiles]);
  const useFile = (name: string) => {
    if (!manifest.iconDefinitions[name]) define(name);
  };
  for (const [key, value] of Object.entries(config.files.associations)) {
    const name = value.toLowerCase();
    if (!knownFiles.has(name)) continue;
    useFile(name);
    const ext = extensionKey(key);
    if (ext) manifest.fileExtensions[ext] = name;
    else manifest.fileNames[key.toLowerCase()] = name;
  }
  for (const [id, value] of Object.entries(config.languages.associations)) {
    const name = value.toLowerCase();
    if (!knownFiles.has(name)) continue;
    useFile(name);
    manifest.languageIds[id] = name;
  }

  // --- Papkalar ---
  if (config.folders.theme === 'none') return manifest;

  const defineFolder = (name: string) => {
    if (manifest.iconDefinitions[name]) return;
    define(name);
    define(name + openSuffix);
  };
  defineFolder(defaultFolderIcon);
  defineFolder(rootFolderIcon);
  manifest.folder = defaultFolderIcon;
  manifest.folderExpanded = defaultFolderIcon + openSuffix;
  manifest.rootFolder = rootFolderIcon;
  manifest.rootFolderExpanded = rootFolderIcon + openSuffix;

  const mapFolder = (folderName: string, iconName: string) => {
    manifest.folderNames[folderName] = iconName;
    manifest.folderNamesExpanded[folderName] = iconName + openSuffix;
  };
  const mapFolderIcon = (icon: FolderIcon) => {
    defineFolder(icon.name);
    for (const folderName of icon.folderNames.flatMap(expandFolderName)) mapFolder(folderName, icon.name);
  };

  if (config.folders.theme === 'specific') {
    for (const icon of ordered(icons.folders, packs)) mapFolderIcon(icon);
  }

  const knownFolders = folderIconNameSet(icons);
  // Clone'lar foydalanuvchining aniq tanlovi: classic mavzuda ham ishlaydi
  for (const clone of config.folders.customClones) {
    if (!folderCloneBase(clone, icons)) continue;
    const name = folderCloneIconName(clone.name);
    knownFolders.add(name);
    mapFolderIcon({ name, folderNames: clone.folderNames });
  }

  for (const [folderName, value] of Object.entries(config.folders.associations)) {
    const name = folderIconName(value);
    if (!knownFolders.has(name)) continue;
    defineFolder(name);
    mapFolder(folderName.toLowerCase(), name);
  }

  return manifest;
};

/** Sozlamalardagi xatolar (noma'lum ikon nomlari) — foydalanuvchiga ogohlantirish uchun. */
export const findConfigProblems = (config: Config, icons: IconSet = defaultIconSet): string[] => {
  const files = fileIconNameSet(icons);
  const folders = folderIconNameSet(icons);
  const problems: string[] = [];
  for (const c of config.files.customClones) {
    if (fileCloneBase(c, icons)) files.add(fileCloneIconName(c.name));
    else problems.push(`files.customClones "${c.name}": unknown base "${c.base}"`);
  }
  for (const c of config.folders.customClones) {
    if (folderCloneBase(c, icons)) folders.add(folderCloneIconName(c.name));
    else problems.push(`folders.customClones "${c.name}": unknown base "${c.base}"`);
  }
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
