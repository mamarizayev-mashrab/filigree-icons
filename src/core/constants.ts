export const themeId = 'piksel-icon-theme';

/** Manifest file name (`*icon-theme.json` gets schema validation in VS Code). */
export const manifestFileName = `${themeId}.json`;

/** Icons folder relative to the manifest (the manifest lives in `dist/`). */
export const iconPathPrefix = '../icons/';

/** Suffix for expanded (open) folder icons. */
export const openSuffix = '-open';

export const defaultFileIcon = 'file';
export const defaultFolderIcon = 'folder';
export const rootFolderIcon = 'folder-root';
