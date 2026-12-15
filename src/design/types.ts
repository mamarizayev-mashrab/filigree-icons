import type { ColorMap, Grid } from './pixel';

/** File icon design. */
export type FileDesign =
  /** Colored square + pixel letters (1–3 characters). */
  | { kind: 'label'; text: string; color: string; textColor?: string }
  /** Colored square + pictogram (`marks.ts`). */
  | { kind: 'mark'; mark: Grid; color: string; markColor?: string }
  /** Free-form shape (`shapes.ts`); keys 'a'/'b' map to colors. */
  | { kind: 'shape'; grid: Grid; colors: ColorMap };

/** Folder icon design: folder color + motive (pictogram or 2 letters). */
export type FolderDesign = {
  color: string;
  motive?: { grid: Grid } | { text: string };
};
