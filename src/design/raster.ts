import { SIZE } from './pixel';
import type { Layer } from './render';

/** Pixel matrix: `pixels[y][x]` = `#rrggbb` or `null` (transparent). */
export type Pixels = (string | null)[][];

/** Rasterizes layers into a pixel matrix (same result as the SVG). */
export const layersToPixels = (layers: Layer[], size = SIZE): Pixels => {
  const out: Pixels = Array.from({ length: size }, () => Array<string | null>(size).fill(null));
  for (const { grid, colors, ox = 0, oy = 0 } of layers) {
    grid.forEach((row, y) => {
      [...row].forEach((ch, x) => {
        if (ch === '.' || ch === ' ') return;
        const color = colors[ch];
        if (!color) throw new Error(`No color for '${ch}'`);
        if (out[oy + y]?.[ox + x] !== undefined) out[oy + y][ox + x] = color;
      });
    });
  }
  return out;
};
