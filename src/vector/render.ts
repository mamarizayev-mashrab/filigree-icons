/**
 * Renders icons as SVG text on a 16×16 canvas: the size VS Code draws explorer icons at,
 * so shapes line up with real pixels. Pure functions: no file access (also used at runtime).
 *
 * Every SVG carries `data-kind` and `data-color` on its root, so its colors can be swapped
 * later without the original glyph (`recolorSvg`): custom colors, clones, light-theme variants.
 */
import { darken, lighten, luminance } from './color';
import { FOLDER_CLOSED, FOLDER_OPEN_BACK, FOLDER_OPEN_FRONT, FOLDER_OPEN_GAP } from './folder';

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

/**
 * A glyph placed into a square box of the canvas, filled with one color.
 * `bold` thickens its strokes by that many canvas pixels (an outline in the same color).
 */
export const placeGlyph = (glyph: Glyph, x: number, y: number, size: number, fill: string, bold = 0): string => {
  const outline = bold
    ? ` stroke="${fill}" stroke-width="${Number(((bold * Math.max(glyph.viewBox[2], glyph.viewBox[3])) / size).toFixed(3))}" stroke-linejoin="round"`
    : '';
  return `<g fill="${fill}"${outline} transform="${glyphTransform(glyph, x, y, size)}">${glyph.body}</g>`;
};

/**
 * Box of a file glyph. Material Symbols already have a 2/24 margin built in,
 * so they get a larger box to end up the same visual size as brand logos.
 */
const fileBox = (glyph: Glyph) => (glyph.padded ? { x: -0.4, y: -0.4, size: 16.8 } : { x: 1, y: 1, size: 14 });

const root = (kind: IconKind, color: string, inner: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" data-kind="${kind}" data-color="${color}">${inner}</svg>`;

/** Text color on a monogram tile. */
const textOn = (tile: string) => (luminance(tile) > 0.42 ? darken(tile, 0.78) : lighten(tile, 0.9));

/**
 * Folder symbol color: a light tint of the folder color (like Material Design's 100 shade),
 * or a deep shade on very light folders (yellow, lime), where a tint would not show.
 */
const folderSymbol = (color: string) => (luminance(color) > 0.5 ? darken(color, 0.5) : lighten(color, 0.72));

/** The colors an icon of this kind uses, derived from its main color (order matters for recoloring). */
export const paletteOf = (kind: IconKind, color: string): string[] => {
  switch (kind) {
    case 'file':
    case 'logo':
      return [color];
    case 'mono':
      return [color, textOn(color)];
    case 'folder':
    case 'folder-open':
      return [color, folderSymbol(color)];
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

/**
 * Symbol box on a folder: bottom right, overlapping the folder's bottom edge (like Material Icon Theme).
 * Material Symbols have a 2/24 margin built in, so they get a box that is 24/20 larger.
 */
const symbolBox = (glyph: Glyph) => (glyph.padded ? { x: 5, y: 4.6, size: 11.6 } : { x: 6.3, y: 6, size: 9.4 });

/** Open folder: one color, the front flap separated from the back wall by a transparent gap. */
const openFolder = (color: string) =>
  `<mask id="f"><rect width="16" height="16" fill="#fff"/>` +
  `<path d="${FOLDER_OPEN_FRONT}" fill="#000" stroke="#000" stroke-width="${FOLDER_OPEN_GAP * 2}" stroke-linejoin="round"/></mask>` +
  `<path fill="${color}" mask="url(#f)" d="${FOLDER_OPEN_BACK}"/><path fill="${color}" d="${FOLDER_OPEN_FRONT}"/>`;

/** Folder icon: a flat folder in one color, with an optional symbol in a light tint of it drawn over its corner. */
export const renderFolder = (color: string, symbol: Glyph | undefined, open: boolean): string => {
  const kind: IconKind = open ? 'folder-open' : 'folder';
  const shapes = open ? openFolder(color) : `<path fill="${color}" d="${FOLDER_CLOSED}"/>`;
  if (!symbol) return root(kind, color, shapes);
  const box = symbolBox(symbol);
  return root(kind, color, shapes + placeGlyph(symbol, box.x, box.y, box.size, folderSymbol(color), symbol.padded ? 0.45 : 0));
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
