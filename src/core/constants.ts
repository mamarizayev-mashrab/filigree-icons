export const themeId = 'piksel-icon-theme';

/** Manifest file name (`*icon-theme.json` gets schema validation in VS Code). */
export const manifestFileName = `${themeId}.json`;

/** Icons folder relative to the manifest (the manifest lives in `dist/`). */
export const iconPathPrefix = '../icons/';

/** Suffix for expanded (open) folder icons. */
export const openSuffix = '-open';

/** Suffix of light-theme icon variants: `rust` → `rust_light`, `folder-src-open` → `folder-src-open_light`. */
export const lightSuffix = '_light';

export const defaultFileIcon = 'file';
export const defaultFolderIcon = 'folder';
export const rootFolderIcon = 'folder-root';

/** Glyph of the default file icon. */
export const defaultFileGlyph = 'ms:draft' as const;
