import {
  type Config,
  type FileClone,
  type FolderClone,
  fileCloneIconName,
  folderCloneIconName,
  getDefaultConfig,
} from './config';
import { hasLightVariant } from '../vector/color';
import {
  defaultFileIcon,
  defaultFolderIcon,
  iconPathPrefix,
  lightSuffix,
  openSuffix,
  rootFolderIcon,
} from './constants';
import { defaultIconSet, type IconSet } from './icons';
import type { FileIcon, FolderIcon, IconPack, Manifest, ManifestMaps } from './models';
import { expandPatterns } from './patterns';

export { defaultIconSet, type IconSet };

export type ManifestOptions = {
  config?: Config;
  /** Path of the icons folder relative to the manifest, ending with `/`. */
  iconBase?: string;
  /** If set, only these icons are taken from `iconBase`; all others from the shipped `icons/`. */
  customIcons?: ReadonlySet<string>;
  icons?: IconSet;
};

/** `src` → `src`, `.src`, `_src`, `-src`, `__src__` */
export const expandFolderName = (name: string): string[] => {
  const n = name.toLowerCase();
  return [n, `.${n}`, `_${n}`, `-${n}`, `__${n}__`];
};

/** All file names an icon claims (explicit + expanded from patterns). */
export const fileNamesOf = (icon: Pick<FileIcon, 'fileNames' | 'patterns'>): string[] => [
  ...(icon.fileNames ?? []),
  ...expandPatterns(icon.patterns),
];

/** Extracts the extension from a `*.ext` key, otherwise `undefined`. */
const extensionKey = (key: string): string | undefined => {
  const m = /^\*{1,2}\.(.+)$/.exec(key);
  return m ? m[1].toLowerCase() : undefined;
};

/** Folder icon value: `"src"` or `"folder-src"` → `"folder-src"`; `""`/`"folder"` → the default folder. */
export const folderIconName = (value: string): string => {
  const v = value.toLowerCase();
  if (v === '' || v === defaultFolderIcon) return defaultFolderIcon;
  return v.startsWith('folder-') ? v : `folder-${v}`;
};

/** Pack filter: regular icons always, pack icons only when their pack is enabled. */
const isActive = (icon: { enabledFor?: IconPack[] }, packs: IconPack[]) =>
  !icon.enabledFor || icon.enabledFor.some((p) => packs.includes(p));

/** Regular icons first, pack icons after — so packs override the defaults. */
const ordered = <T extends { enabledFor?: IconPack[] }>(icons: T[], packs: IconPack[]): T[] => [
  ...icons.filter((i) => !i.enabledFor),
  ...icons.filter((i) => i.enabledFor && isActive(i, packs)),
];

const fileIconNameSet = (icons: IconSet) => new Set([defaultFileIcon, ...icons.files.map((i) => i.name)]);
const folderIconNameSet = (icons: IconSet) =>
  new Set([defaultFolderIcon, rootFolderIcon, ...icons.folders.map((i) => i.name)]);

/** Whether the clone base is a known icon; returns its name if so. */
export const fileCloneBase = (clone: Pick<FileClone, 'base'>, icons: IconSet = defaultIconSet) =>
  fileIconNameSet(icons).has(clone.base) ? clone.base : undefined;

export const folderCloneBase = (clone: Pick<FolderClone, 'base'>, icons: IconSet = defaultIconSet) => {
  const name = clone.base === 'root' ? rootFolderIcon : folderIconName(clone.base);
  return folderIconNameSet(icons).has(name) ? name : undefined;
};

/** Builds the VS Code manifest from the icon lists and the settings. */
export const generateManifest = ({
  config = getDefaultConfig(),
  iconBase = iconPathPrefix,
  customIcons,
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
    const base = !customIcons || customIcons.has(name) ? iconBase : iconPathPrefix;
    manifest.iconDefinitions[name] = { iconPath: `${base}${name}.svg` };
  };

  // --- Files ---
  const mapFile = (icon: Pick<FileIcon, 'name' | 'fileExtensions' | 'fileNames' | 'patterns'>) => {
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
  for (const [id, name] of Object.entries(icons.languageIds)) {
    if (usableFiles.has(name)) manifest.languageIds[id] = name;
  }

  // User clones override packs too
  for (const clone of config.files.customClones) {
    if (!fileCloneBase(clone, icons)) continue;
    const name = fileCloneIconName(clone.name);
    mapFile({ name, fileExtensions: clone.fileExtensions, fileNames: clone.fileNames });
    usableFiles.add(name);
  }

  // Associations override everything. Icons from disabled packs may be used too.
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

  // --- Folders ---
  if (config.folders.theme !== 'none') mapFolders(manifest, config, icons, define);

  addLightVariants(manifest, iconColors(config, icons), define);
  return manifest;
};

const mapFolders = (manifest: Manifest, config: Config, icons: IconSet, define: (name: string) => void) => {
  const packs = config.activeIconPacks;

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
  const mapFolderIcon = (icon: Pick<FolderIcon, 'name' | 'folderNames'>) => {
    defineFolder(icon.name);
    for (const folderName of icon.folderNames.flatMap(expandFolderName)) mapFolder(folderName, icon.name);
  };

  if (config.folders.theme === 'specific') {
    for (const icon of ordered(icons.folders, packs)) mapFolderIcon(icon);
  }

  const knownFolders = folderIconNameSet(icons);
  // Clones are an explicit user choice: they also apply in the classic theme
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
};

/** Main color of every icon that can appear in the manifest (as configured, before contrast fixes). */
const iconColors = (config: Config, icons: IconSet): Map<string, string> => {
  const colors = new Map<string, string>();
  for (const icon of icons.files) colors.set(icon.name, icon.color);
  for (const icon of icons.folders) colors.set(icon.name, icon.color);
  colors.set(defaultFileIcon, config.files.color);
  colors.set(defaultFolderIcon, config.folders.color);
  colors.set(rootFolderIcon, config.rootFolders.color);
  for (const c of config.files.customClones) colors.set(fileCloneIconName(c.name), c.color);
  for (const c of config.folders.customClones) colors.set(folderCloneIconName(c.name), c.color);
  return colors;
};

/**
 * Light themes: icons whose color had to change for contrast get a `_light` variant,
 * listed in the manifest's `light` section (VS Code uses it instead on light themes).
 */
const addLightVariants = (
  manifest: Manifest,
  colors: Map<string, string>,
  define: (name: string) => void,
) => {
  const variant = (name: string): string | undefined => {
    const color = colors.get(name.endsWith(openSuffix) ? name.slice(0, -openSuffix.length) : name);
    if (!color || !hasLightVariant(color)) return undefined;
    define(name + lightSuffix);
    return name + lightSuffix;
  };
  const light: ManifestMaps = {};
  const single = ['file', 'folder', 'folderExpanded', 'rootFolder', 'rootFolderExpanded'] as const;
  for (const key of single) {
    const name = manifest[key];
    const v = name ? variant(name) : undefined;
    if (v) light[key] = v;
  }
  const maps = ['fileExtensions', 'fileNames', 'languageIds', 'folderNames', 'folderNamesExpanded'] as const;
  for (const key of maps) {
    const entries = Object.entries(manifest[key]).flatMap(([k, name]) => {
      const v = variant(name);
      return v ? [[k, v] as const] : [];
    });
    if (entries.length) light[key] = Object.fromEntries(entries);
  }
  if (Object.keys(light).length) manifest.light = light;
};

/** Problems in the settings (unknown icon names), for warning the user. */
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
