/**
 * Renders every shipped icon (build time): file, language and folder icons with their
 * default colors, plus `_light` variants where a color had to change for light themes.
 */
import { DEFAULT_FILE_COLOR, DEFAULT_FOLDER_COLOR, DEFAULT_ROOT_FOLDER_COLOR } from '../core/config';
import {
  defaultFileGlyph,
  defaultFileIcon,
  defaultFolderIcon,
  lightSuffix,
  openSuffix,
  rootFolderIcon,
} from '../core/constants';
import { defaultIconSet, type IconSet } from '../core/icons';
import type { GlyphRef } from '../core/models';
import { themedColors } from './color';
import { loadGlyph, monogramPath } from './glyphs';
import { type Glyph, recolorSvg, renderFile, renderFolder, renderMonogram } from './render';

const cache = new Map<GlyphRef, Glyph>();
const glyph = (ref: GlyphRef): Glyph => {
  let g = cache.get(ref);
  if (!g) cache.set(ref, (g = loadGlyph(ref)));
  return g;
};

/** File icon SVG for a glyph reference in an (already contrast-fixed) color. */
export const renderFileIcon = (ref: GlyphRef, color: string): string =>
  ref.startsWith('tx:') ? renderMonogram(monogramPath(ref.slice(3)), color) : renderFile(glyph(ref), color);

/** Adds an icon in its dark-theme color, and its light-theme variant when that differs. */
const addThemed = (icons: Map<string, string>, name: string, color: string, render: (c: string) => string) => {
  const { dark, light } = themedColors(color.toLowerCase());
  const svg = render(dark);
  icons.set(name, svg);
  if (light !== dark) icons.set(name + lightSuffix, recolorSvg(svg, light));
};

export const buildIcons = (set: IconSet = defaultIconSet): Map<string, string> => {
  const icons = new Map<string, string>();
  const file = (name: string, ref: GlyphRef, color: string) =>
    addThemed(icons, name, color, (c) => renderFileIcon(ref, c));
  const folder = (name: string, color: string, symbol?: GlyphRef) => {
    const g = symbol ? glyph(symbol) : undefined;
    addThemed(icons, name, color, (c) => renderFolder(c, g, false));
    addThemed(icons, name + openSuffix, color, (c) => renderFolder(c, g, true));
  };

  file(defaultFileIcon, defaultFileGlyph, DEFAULT_FILE_COLOR);
  folder(defaultFolderIcon, DEFAULT_FOLDER_COLOR);
  folder(rootFolderIcon, DEFAULT_ROOT_FOLDER_COLOR);
  for (const icon of set.files) file(icon.name, icon.glyph, icon.color);
  for (const icon of set.folders) folder(icon.name, icon.color, icon.symbol);
  return icons;
};
