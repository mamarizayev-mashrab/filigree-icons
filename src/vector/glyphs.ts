/**
 * Loads glyphs at build time: brand logos (Simple Icons, CC0), Material Symbols (Apache-2.0)
 * and monogram text turned into paths with Inter Tight ExtraBold (OFL-1.1).
 * Not bundled into the extension: the shipped SVGs already contain the geometry.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import opentype, { type Font } from 'opentype.js';
import type { GlyphRef } from '../core/models';
import type { Glyph } from './render';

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

const LOGOS = join(process.cwd(), 'vendor', 'devicon');

const NAMED: Record<string, string> = { white: '#ffffff', black: '#000000', red: '#ff0000', blue: '#0000ff' };

/** `#ABC`, `#AABBCC`, `white` → `#aabbcc`; other values (none, url(...)) unchanged. */
const normalizeColor = (v: string): string => {
  const c = v.trim().toLowerCase();
  if (NAMED[c]) return NAMED[c];
  if (/^#[0-9a-f]{3}$/.test(c)) return `#${[...c.slice(1)].map((x) => x + x).join('')}`;
  return c;
};

/**
 * A full-color logo from `vendor/devicon/<file>.svg`, made uniform: `style` declarations become
 * attributes, colors are lowercase `#rrggbb`, and unpainted shapes get the SVG default (black)
 * explicitly, so contrast fixes can see every color. `main` is the most used non-gray color.
 */
export const loadLogo = (file: string): { glyph: Glyph; main: string } => {
  let svg = readFileSync(join(LOGOS, `${file}.svg`), 'utf8')
    .replace(/<\?xml[^>]*>|<!--[\s\S]*?-->/g, '')
    // Self-contained SVG 2: `xlink:href` → `href`, no other namespaced attributes
    .replace(/\bxlink:href=/g, 'href=')
    .replace(/\s(?:xmlns:\w+|xml:\w+|\w+:[\w-]+)="[^"]*"/g, '')
    .replace(/ style="([^"]*)"/g, (_, css: string) =>
      css
        .split(';')
        .map((d) => d.split(':').map((x) => x.trim()))
        .filter(([k, v]) => k && v)
        .map(([k, v]) => ` ${k}="${v}"`)
        .join(''),
    )
    .replace(/(fill|stroke|stop-color)="([^"]+)"/g, (_, a: string, v: string) => `${a}="${normalizeColor(v)}"`);
  if (/<(style|image|text|filter|mask)\b|class="|<\w+:/.test(svg)) throw new Error(`Unsupported logo SVG: ${file}`);
  const glyph = parseSvg(svg, false);
  glyph.body = `<g fill="#000000">${glyph.body}</g>`;

  const counts = new Map<string, number>();
  for (const [, c] of svg.matchAll(/(?:fill|stop-color)="(#[0-9a-f]{6})"/g)) counts.set(c, (counts.get(c) ?? 0) + 1);
  const gray = (c: string) => {
    const [r, g, b] = [1, 3, 5].map((i) => Number.parseInt(c.slice(i, i + 2), 16));
    return Math.max(r, g, b) - Math.min(r, g, b) < 24;
  };
  const ranked = [...counts].sort((a, b) => b[1] - a[1]).map(([c]) => c);
  const main = ranked.find((c) => !gray(c)) ?? ranked[0] ?? '#000000';
  return { glyph, main };
};
