import { getDefaultConfig, type SvgOptions, svgOptions } from '../core/config';
import { defaultFileIcon, defaultFolderIcon, openSuffix, rootFolderIcon } from '../core/constants';
import { lighten, saturate } from './color';
import { fileDesigns } from './fileDesigns';
import { folderDesigns } from './folderDesigns';
import { renderFile, renderFolder } from './render';
import type { FileDesign } from './types';

/** SVG ichidagi barcha `fill` ranglariga to'yinganlikni, ildizga shaffoflikni qo'llaydi. */
export const applySvgEffects = (svg: string, opacity: number, saturation: number): string => {
  let out = svg;
  if (saturation !== 1) {
    out = out.replace(/fill="(#[0-9a-fA-F]{6})"/g, (_, c: string) => `fill="${saturate(c, saturation)}"`);
  }
  if (opacity < 1) {
    out = out.replace(/^<svg /, `<svg opacity="${Number(opacity.toFixed(2))}" `);
  }
  return out;
};

const fileDesignWithColor = (color: string): FileDesign => {
  const base = fileDesigns[defaultFileIcon];
  if (base.kind !== 'shape') return base;
  return { ...base, colors: { a: color, b: lighten(color, 0.5) } };
};

/**
 * Barcha ikonlarni SVG matn sifatida yasaydi: nom → svg.
 * Standart fayl/papka/ildiz papka ranglari, shaffoflik va to'yinganlik sozlamalardan olinadi.
 */
export const buildIcons = (options: SvgOptions = svgOptions(getDefaultConfig())): Map<string, string> => {
  const icons = new Map<string, string>();
  const add = (name: string, svg: string) =>
    icons.set(name, applySvgEffects(svg, options.opacity, options.saturation));

  for (const [name, design] of Object.entries(fileDesigns)) {
    add(name, renderFile(name === defaultFileIcon ? fileDesignWithColor(options.fileColor) : design));
  }

  for (const [name, design] of Object.entries(folderDesigns)) {
    const d =
      name === defaultFolderIcon
        ? { ...design, color: options.folderColor }
        : name === rootFolderIcon
          ? { ...design, color: options.rootFolderColor }
          : design;
    add(name, renderFolder(d, false));
    add(name + openSuffix, renderFolder(d, true));
  }
  return icons;
};
