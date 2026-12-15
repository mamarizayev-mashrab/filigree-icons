import { lighten } from './color';
import type { FileDesign, FolderDesign } from './types';

/**
 * Clone: keeps the shape of an existing design and only swaps its main color.
 * The text/mark color is picked automatically for the new background.
 */
export const cloneFileDesign = (base: FileDesign, color: string): FileDesign => {
  switch (base.kind) {
    case 'label':
      return { kind: 'label', text: base.text, color };
    case 'mark':
      return { kind: 'mark', mark: base.mark, color };
    case 'shape':
      return {
        kind: 'shape',
        grid: base.grid,
        colors: { ...base.colors, a: color, ...(base.colors.b ? { b: lighten(color, 0.5) } : {}) },
      };
  }
};

export const cloneFolderDesign = (base: FolderDesign, color: string): FolderDesign => ({ ...base, color });
