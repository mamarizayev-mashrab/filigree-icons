import type { ColorMap, Grid } from './pixel';

/** Fayl ikoni dizayni. */
export type FileDesign =
  /** Rangli kvadrat + piksel harflar (1–3 belgi). */
  | { kind: 'label'; text: string; color: string; textColor?: string }
  /** Rangli kvadrat + piktogramma (`marks.ts`). */
  | { kind: 'mark'; mark: Grid; color: string; markColor?: string }
  /** Erkin shakl (`shapes.ts`), 'a'/'b' kalitlari rangga bog'lanadi. */
  | { kind: 'shape'; grid: Grid; colors: ColorMap };

/** Papka ikoni dizayni: papka rangi + belgi (piktogramma yoki 2 harf). */
export type FolderDesign = {
  color: string;
  motive?: { grid: Grid } | { text: string };
};
