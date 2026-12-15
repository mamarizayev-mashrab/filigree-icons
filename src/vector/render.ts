/**
 * Renders icons as SVG text on a 16×16 canvas: the size VS Code draws explorer icons at,
 * so shapes line up with real pixels. Pure functions: no file access (also used at runtime).
 *
 * Every SVG carries `data-kind` and `data-color` on its root, so its colors can be swapped
 * later without the original glyph (`recolorSvg`): custom colors, clones, light-theme variants.
 */
import { darken, lighten, luminance, mix } from './color';
import { FOLDER_CLOSED, FOLDER_OPEN_BACK, FOLDER_OPEN_FRONT } from './folder';

/** Glyph geometry: `viewBox` = [minX, minY, width, height], `body` = inner SVG markup. */
export type Glyph = { viewBox: [number, number, number, number]; body: string; padded?: boolean };

export type IconKind = 'file' | 'mono' | 'logo' | 'folder' | 'folder-open';

/** Transform that places a glyph into a square box of the canvas (keeps the aspect ratio, centers it). */
const glyphTransform = (glyph: Glyph, x: number, y: number, size: number): string => {
  const [minX, minY, w, h] = glyph.viewBox;
  const s = size / Math.max(w, h);
  const ox = x + (size - w * s) / 2 - minX * s;
  const oy = y + (size - h * s) / 2 - minY * s;
  const r = (n: number) => Number(n.toFixed(4));
  return `translate(${r(ox)} ${r(oy)}) scale(${r(s)})`;
};

/** A glyph placed into a square box of the canvas, filled with one color. */
export const placeGlyph = (glyph: Glyph, x: number, y: number, size: number, fill: string): string =>
  `<g fill="${fill}" transform="${glyphTransform(glyph, x, y, size)}">${glyph.body}</g>`;

/**
 * Box of a file glyph. Material Symbols already have a 2/24 margin built in,
 * so they get a larger box to end up the same visual size as brand logos.
 */
const fileBox = (glyph: Glyph) => (glyph.padded ? { x: -0.4, y: -0.4, size: 16.8 } : { x: 1, y: 1, size: 14 });

const root = (kind: IconKind, color: string, inner: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" data-kind="${kind}" data-color="${color}">${inner}</svg>`;

/** Text color on a monogram tile. */
const textOn = (tile: string) => (luminance(tile) > 0.42 ? darken(tile, 0.78) : lighten(tile, 0.9));

/** Back wall of an open folder. */
const folderBack = (color: string) => mix(color, '#000000', 0.28);

/** Folder symbol color: a deep shade on light folders, a light tint on dark ones. */
const folderSymbol = (color: string) => (luminance(color) > 0.22 ? darken(color, 0.55) : lighten(color, 0.7));

/** The colors an icon of this kind uses, derived from its main color (order matters for recoloring). */
export const paletteOf = (kind: IconKind, color: string): string[] => {
  switch (kind) {
    case 'file':
    case 'logo':
      return [color];
    case 'mono':
      return [color, textOn(color)];
    case 'folder':
      return [color, folderSymbol(color)];
    case 'folder-open':
      return [color, folderSymbol(color), folderBack(color)];
  }
};

/** File icon: a logo or symbol in one color. */
export const renderFile = (glyph: Glyph, color: string): string => {
  const box = fileBox(glyph);
  return root('file', color, placeGlyph(glyph, box.x, box.y, box.size, color));
};

/** Every color an SVG paints with (`fill`, `stroke` and gradient `stop-color`). */
const PAINT = /(fill|stroke|stop-color)="(#[0-9a-f]{6})"/g;

/** Replaces every paint color of an SVG. */
export const mapPaint = (svg: string, f: (color: string) => string): string =>
  svg.replace(PAINT, (_, attr: string, c: string) => `${attr}="${f(c)}"`);

/**
 * Multi-color logo file icon (brand colors kept). `main` is the logo's dominant color:
 * a clone or custom color turns the logo into a one-color silhouette of it.
 */
export const renderLogo = (glyph: Glyph, main: string): string =>
  root('logo', main, `<g transform="${glyphTransform(glyph, 1, 1, 14)}">${glyph.body}</g>`);

/** Monogram file icon: a rounded tile with text cut in a contrasting color. `text` is already a 16-grid path. */
export const renderMonogram = (textPath: string, color: string): string =>
  root(
    'mono',
    color,
    `<rect x="1" y="2" width="14" height="12" rx="2.5" fill="${color}"/><path fill="${textOn(color)}" d="${textPath}"/>`,
  );

/** Symbol box on a folder: bottom right, overlapping the edge, with a transparent gap around it. */
const symbolBox = (glyph: Glyph) => (glyph.padded ? { x: 4.4, y: 4.4, size: 12.5 } : { x: 6, y: 6, size: 10 });

export const renderFolder = (color: string, symbol: Glyph | undefined, open: boolean): string => {
  const kind: IconKind = open ? 'folder-open' : 'folder';
  const shapes = open
    ? `<path fill="${folderBack(color)}" d="${FOLDER_OPEN_BACK}"/><path fill="${color}" d="${FOLDER_OPEN_FRONT}"/>`
    : `<path fill="${color}" d="${FOLDER_CLOSED}"/>`;
  if (!symbol) return root(kind, color, shapes);

  // The symbol is defined once and used twice: as the cut-out (with a stroke for the gap) and drawn on top
  const box = symbolBox(symbol);
  const gap = Number(((1.1 * Math.max(symbol.viewBox[2], symbol.viewBox[3])) / box.size).toFixed(3));
  return root(
    kind,
    color,
    `<defs><g id="s" transform="${glyphTransform(symbol, box.x, box.y, box.size)}">${symbol.body}</g></defs>` +
      `<mask id="m"><rect width="16" height="16" fill="#fff"/>` +
      `<use href="#s" fill="#000" stroke="#000" stroke-width="${gap}" stroke-linejoin="round"/></mask>` +
      `<g mask="url(#m)">${shapes}</g><use href="#s" fill="${folderSymbol(color)}"/>`,
  );
};

const ROOT_ATTRS = /<svg [^>]*data-kind="([a-z-]+)" data-color="(#[0-9a-f]{6})"/;

/** Kind and main color of an SVG made by this module. */
export const readIconMeta = (svg: string): { kind: IconKind; color: string } | undefined => {
  const m = ROOT_ATTRS.exec(svg);
  return m ? { kind: m[1] as IconKind, color: m[2] } : undefined;
};

/** Swaps an icon's colors to those derived from `color`, keeping its shapes. */
export const recolorSvg = (svg: string, color: string): string => {
  const meta = readIconMeta(svg);
  if (!meta || meta.color === color) return svg;
  if (meta.kind === 'logo') {
    // A logo in one new color: every paint becomes that color, it is a plain file icon from now on
    return mapPaint(svg, () => color).replace(/data-kind="logo" data-color="#[0-9a-f]{6}"/, `data-kind="file" data-color="${color}"`);
  }
  const from = paletteOf(meta.kind, meta.color);
  const to = paletteOf(meta.kind, color);
  const map = new Map(from.map((c, i) => [c, to[i]]));
  return svg
    .replace(/fill="(#[0-9a-f]{6})"/g, (all, c: string) => (map.has(c) ? `fill="${map.get(c)}"` : all))
    .replace(`data-color="${meta.color}"`, `data-color="${color}"`);
};
