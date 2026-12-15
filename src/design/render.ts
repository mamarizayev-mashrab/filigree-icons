import { contrastOn, darken, lighten } from './color';
import { textToGrid } from './font';
import { type ColorMap, type Grid, gridToPaths, overlay, SIZE, svg } from './pixel';
import { BOX, FOLDER, FOLDER_OPEN, WIDE_BOX } from './shapes';
import type { FileDesign, FolderDesign } from './types';

/** One layer: grid + colors + offset. An icon is a list of layers. */
export type Layer = { grid: Grid; colors: ColorMap; ox?: number; oy?: number };

/** Row where label text starts (vertically centered in the BOX). */
const LABEL_TOP = 6;

export const fileLayers = (design: FileDesign): Layer[] => {
  switch (design.kind) {
    case 'shape':
      return [{ grid: design.grid, colors: design.colors }];
    case 'mark':
      return [
        { grid: BOX, colors: { a: design.color } },
        { grid: design.mark, colors: { '#': design.markColor ?? contrastOn(design.color) } },
      ];
    case 'label': {
      const wide = design.text.length >= 3;
      // 2 letters: 2px gap → 8px wide, exactly centered in the square
      const text = textToGrid(design.text, design.text.length === 2 ? 2 : 1);
      return [
        { grid: wide ? WIDE_BOX : BOX, colors: { a: design.color } },
        {
          grid: text,
          colors: { '#': design.textColor ?? contrastOn(design.color) },
          ox: Math.floor((SIZE - text[0].length) / 2),
          oy: LABEL_TOP,
        },
      ];
    }
  }
};

const motiveGrid = (design: FolderDesign): Grid | undefined => {
  if (!design.motive) return undefined;
  return 'grid' in design.motive ? design.motive.grid : textToGrid(design.motive.text, 1);
};

/** Folder icon. The motive sits in the bottom-right corner (up to column 13, row 12). */
export const folderLayers = (design: FolderDesign, open: boolean): Layer[] => {
  const shape = open ? FOLDER_OPEN : FOLDER;
  const motive = motiveGrid(design);
  const grid = motive ? overlay(shape, motive, 14 - motive[0].length, 13 - motive.length) : [...shape];
  return [
    {
      grid,
      colors: { a: design.color, b: darken(design.color, 0.25), '#': lighten(design.color, 0.75) },
    },
  ];
};

export const layersToSvg = (layers: Layer[]): string =>
  svg(layers.map((l) => gridToPaths(l.grid, l.colors, l.ox, l.oy)).join(''));

export const renderFile = (design: FileDesign): string => layersToSvg(fileLayers(design));
export const renderFolder = (design: FolderDesign, open: boolean): string =>
  layersToSvg(folderLayers(design, open));
