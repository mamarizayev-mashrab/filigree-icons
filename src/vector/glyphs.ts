/**
 * Loads glyphs at build time: brand logos (Simple Icons, CC0), Material Symbols (Apache-2.0)
 * and monogram text turned into paths with Inter Tight ExtraBold (OFL-1.1).
 * Not bundled into the extension: the shipped SVGs already contain the geometry.
 */
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import opentype, { type Font } from 'opentype.js';
import type { GlyphRef } from '../core/models';
import type { Glyph } from './render';

const require = createRequire(join(process.cwd(), 'package.json'));
const pkgDir = (name: string) => join(process.cwd(), 'node_modules', name);

const SYMBOLS = join(pkgDir('@material-symbols/svg-400'), 'rounded');
const BRANDS = join(pkgDir('simple-icons'), 'icons');
const FONT = join(pkgDir('@fontsource/inter-tight'), 'files', 'inter-tight-latin-800-normal.woff');

const parseSvg = (svg: string, padded: boolean): Glyph => {
  const viewBox = /viewBox="([^"]+)"/.exec(svg)?.[1].split(/[\s,]+/).map(Number);
  if (viewBox?.length !== 4) throw new Error('SVG without a viewBox');
  const body = svg
    .replace(/^[\s\S]*?<svg[^>]*>/, '')
    .replace(/<\/svg>\s*$/, '')
    .replace(/<title>[\s\S]*?<\/title>/, '')
    .trim();
  return { viewBox: viewBox as Glyph['viewBox'], body, padded };
};

let font: Font | undefined;
const loadFont = () => {
  if (!font) {
    const buf = readFileSync(FONT);
    font = opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
  }
  return font;
};

/**
 * Monogram text as a path on the 16×16 grid, centered on the tile (x 1..15, y 2..14).
 * Capital letters are scaled to a whole-pixel height with the baseline on a pixel edge,
 * so horizontal strokes stay sharp.
 */
export const monogramPath = (text: string): string => {
  const f = loadFont();
  const capRatio = (f.tables.os2?.sCapHeight ?? 0.727 * f.unitsPerEm) / f.unitsPerEm;
  const capPx = text.length >= 3 ? 6 : 7;
  let size = capPx / capRatio;
  const maxWidth = 12;
  const width = (s: number) => {
    const b = f.getPath(text, 0, 0, s).getBoundingBox();
    return b.x2 - b.x1;
  };
  if (width(size) > maxWidth) size *= maxWidth / width(size);
  const capHeight = size * capRatio;
  const baseline = Math.round(8 + capHeight / 2);
  const box = f.getPath(text, 0, 0, size).getBoundingBox();
  const x = 8 - (box.x1 + box.x2) / 2;
  return f.getPath(text, x, baseline, size).toPathData(2);
};

/** Loads a glyph by reference. Throws when it does not exist. */
export const loadGlyph = (ref: GlyphRef): Glyph => {
  const [kind, ...rest] = ref.split(':');
  const name = rest.join(':');
  switch (kind) {
    case 'si':
      return parseSvg(readFileSync(join(BRANDS, `${name}.svg`), 'utf8'), false);
    case 'ms':
      return parseSvg(readFileSync(join(SYMBOLS, `${name}-fill.svg`), 'utf8'), true);
    case 'tx':
      return { viewBox: [0, 0, 16, 16], body: `<path d="${monogramPath(name)}"/>` };
    default:
      throw new Error(`Unknown glyph reference: ${ref}`);
  }
};

/** Simple Icons brand color (`#rrggbb`) for a slug, if known. */
export const brandColor = (slug: string): string | undefined => {
  const icons = require('simple-icons') as Record<string, { slug: string; hex: string }>;
  for (const icon of Object.values(icons)) if (icon.slug === slug) return `#${icon.hex.toLowerCase()}`;
  return undefined;
};
