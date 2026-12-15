import { describe, expect, it } from 'vitest';
import { font, textToGrid } from '../src/design/font';
import * as marks from '../src/design/marks';
import * as motives from '../src/design/motives';
import { gridToPaths } from '../src/design/pixel';
import { renderFile, renderFolder } from '../src/design/render';
import * as shapes from '../src/design/shapes';
import { fileDesigns } from '../src/design/fileDesigns';
import { folderDesigns } from '../src/design/folderDesigns';
import type { Grid } from '../src/design/pixel';

const isSquare16 = (g: Grid) => g.length === 16 && g.every((row) => row.length === 16);

describe('grid sizes', () => {
  it.each(Object.entries(shapes))('shape %s is 16×16', (_, grid) => {
    expect(isSquare16(grid)).toBe(true);
  });

  it.each(Object.entries(marks))('mark %s is 16×16', (_, grid) => {
    expect(isSquare16(grid)).toBe(true);
  });

  it.each(Object.entries(motives))('motive %s is at most 7×7 and rectangular', (_, grid) => {
    expect(grid.length).toBeLessThanOrEqual(7);
    const w = grid[0].length;
    expect(w).toBeLessThanOrEqual(7);
    expect(grid.every((row) => row.length === w)).toBe(true);
  });

  it('every font glyph is 3×5', () => {
    for (const [ch, g] of Object.entries(font)) {
      expect(g.length, ch).toBe(5);
      expect(g.every((row) => row.length === 3), ch).toBe(true);
    }
  });
});

describe('render', () => {
  it('2-letter label is centered', () => {
    expect(textToGrid('TS', 2)[0]).toHaveLength(8);
  });

  it('gridToPaths merges horizontal pixel runs', () => {
    expect(gridToPaths(['.aa.'], { a: '#123456' })).toBe('<path fill="#123456" d="M1 0h2v1h-2z"/>');
  });

  it('all file designs render and use no pure white/black', () => {
    for (const [name, d] of Object.entries(fileDesigns)) {
      const out = renderFile(d);
      expect(out, name).toMatch(/^<svg /);
      expect(out.toLowerCase(), name).not.toMatch(/#(000000|ffffff)\b/);
    }
  });

  it('all folder designs render (closed and open)', () => {
    for (const [name, d] of Object.entries(folderDesigns)) {
      expect(renderFolder(d, false), name).toMatch(/^<svg /);
      expect(renderFolder(d, true), name).toMatch(/^<svg /);
    }
  });
});
