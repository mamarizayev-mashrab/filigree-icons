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

type IconSet = {
  files: FileIcon[];
  folders: FolderIcon[];
  languages: LanguageIcon[];
};

const defaultIconSet: IconSet = {
  files: fileIcons,
  folders: folderIcons,
  languages: languageIcons,
};

/** `src` → `src`, `.src`, `_src`, `-src`, `__src__` */
export const expandFolderName = (name: string): string[] => {
  const n = name.toLowerCase();
  return [n, `.${n}`, `_${n}`, `-${n}`, `__${n}__`];
};

/** Ikonlar ro'yxatidan VS Code manifestini yasaydi. */
export const generateManifest = (icons: IconSet = defaultIconSet): Manifest => {
  const manifest: Manifest = {
    iconDefinitions: {},
    file: defaultFileIcon,
    folder: defaultFolderIcon,
    folderExpanded: defaultFolderIcon + openSuffix,
    rootFolder: rootFolderIcon,
    rootFolderExpanded: rootFolderIcon + openSuffix,
    folderNames: {},
    folderNamesExpanded: {},
    fileExtensions: {},
    fileNames: {},
    languageIds: {},
    hidesExplorerArrows: false,
  };

  const define = (name: string) => {
    manifest.iconDefinitions[name] = { iconPath: `${iconPathPrefix}${name}.svg` };
  };

  for (const name of [defaultFileIcon, defaultFolderIcon, rootFolderIcon]) {
    define(name);
  }
  define(defaultFolderIcon + openSuffix);
  define(rootFolderIcon + openSuffix);

  for (const icon of icons.files) {
    define(icon.name);
    for (const ext of icon.fileExtensions ?? []) {
      manifest.fileExtensions[ext.toLowerCase()] = icon.name;
    }
    for (const fileName of icon.fileNames ?? []) {
      manifest.fileNames[fileName.toLowerCase()] = icon.name;
    }
  }

  for (const icon of icons.folders) {
    define(icon.name);
    define(icon.name + openSuffix);
    for (const folderName of icon.folderNames.flatMap(expandFolderName)) {
      manifest.folderNames[folderName] = icon.name;
      manifest.folderNamesExpanded[folderName] = icon.name + openSuffix;
    }
  }

  for (const icon of icons.languages) {
    define(icon.name);
    for (const id of icon.ids) {
      manifest.languageIds[id] = icon.name;
    }
  }

  return manifest;
};
