import { contrastOn, darken, lighten } from './color';
import { textToGrid } from './font';
import { type Grid, gridToPaths, overlay, SIZE, svg } from './pixel';
import { BOX, FOLDER, FOLDER_OPEN, WIDE_BOX } from './shapes';
import type { FileDesign, FolderDesign } from './types';

/** Yorliq matni boshlanadigan qator (BOX ichida vertikal markaz). */
const LABEL_TOP = 6;

export const renderFile = (design: FileDesign): string => {
  switch (design.kind) {
    case 'shape':
      return svg(gridToPaths(design.grid, design.colors));
    case 'mark':
      return svg(
        gridToPaths(BOX, { a: design.color }) +
          gridToPaths(design.mark, { '#': design.markColor ?? contrastOn(design.color) })
      );
    case 'label': {
      const wide = design.text.length >= 3;
      // 2 harf: 2px oraliq → 8px kenglik, kvadratda aniq markazda turadi
      const text = textToGrid(design.text, design.text.length === 2 ? 2 : 1);
      const ox = Math.floor((SIZE - text[0].length) / 2);
      return svg(
        gridToPaths(wide ? WIDE_BOX : BOX, { a: design.color }) +
          gridToPaths(text, { '#': design.textColor ?? contrastOn(design.color) }, ox, LABEL_TOP)
      );
    }
  }
};

const motiveGrid = (design: FolderDesign): Grid | undefined => {
  if (!design.motive) return undefined;
  return 'grid' in design.motive ? design.motive.grid : textToGrid(design.motive.text, 1);
};

/** Papka ikoni. Belgi pastki o'ng burchakka (ustun 13, qator 12 gacha) joylashadi. */
export const renderFolder = (design: FolderDesign, open: boolean): string => {
  const shape = open ? FOLDER_OPEN : FOLDER;
  const motive = motiveGrid(design);
  const grid = motive
    ? overlay(shape, motive, 14 - motive[0].length, 13 - motive.length)
    : [...shape];
  return svg(
    gridToPaths(grid, {
      a: design.color,
      b: darken(design.color, 0.25),
      '#': lighten(design.color, 0.75),
    })
  );
};
