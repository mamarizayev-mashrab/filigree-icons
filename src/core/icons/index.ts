import type { FileIcon, FolderIcon } from '../models';
import { files } from './files';
import { folders } from './folders';
import generated from './languages.generated.json';

/** All icons: languages (generated from GitHub Linguist), then tools and special files, then folders. */
export type IconSet = {
  /** Later entries win when two claim the same extension or file name: tools override languages. */
  files: FileIcon[];
  folders: FolderIcon[];
  /** VS Code language ID → file icon name */
  languageIds: Record<string, string>;
};

export const defaultIconSet: IconSet = {
  files: [...(generated.icons as FileIcon[]), ...files],
  folders,
  languageIds: generated.languageIds,
};
