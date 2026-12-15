/**
 * Applies the user's look settings to the shipped icons at runtime, without the original glyphs:
 * default file/folder colors, clones (an icon in another color), saturation and opacity.
 */
import { fileCloneIconName, folderCloneIconName, type SvgOptions } from '../core/config';
import { defaultFileIcon, defaultFolderIcon, lightSuffix, openSuffix, rootFolderIcon } from '../core/constants';
import { fileCloneBase, folderCloneBase } from '../core/generateManifest';
import { saturate, themedColors } from '../vector/color';
import { recolorSvg } from '../vector/render';

/** Applies saturation to every `fill` color in the SVG and opacity to its root. */
export const applySvgEffects = (svg: string, opacity: number, saturation: number): string => {
  let out = svg;
  if (saturation !== 1) {
    out = out.replace(/fill="(#[0-9a-f]{6})"/gi, (_, c: string) => `fill="${saturate(c, saturation)}"`);
  }
  if (opacity < 1) {
    out = out.replace(/^<svg /, `<svg opacity="${Number(opacity.toFixed(2))}" `);
  }
  return out;
};

/** `shipped`: icon name → SVG as in `icons/`. Returns the full customized set. */
export const customizeIcons = (shipped: ReadonlyMap<string, string>, options: SvgOptions): Map<string, string> => {
  const icons = new Map(shipped);

  /** Sets `name` (and its light variant) to `base` recolored; `base` is a dark-theme icon. */
  const recolor = (name: string, base: string, color: string) => {
    const svg = shipped.get(base);
    if (!svg) return;
    const { dark, light } = themedColors(color);
    icons.set(name, recolorSvg(svg, dark));
    if (light !== dark) icons.set(name + lightSuffix, recolorSvg(svg, light));
    else icons.delete(name + lightSuffix);
  };
  const recolorFolder = (name: string, base: string, color: string) => {
    recolor(name, base, color);
    recolor(name + openSuffix, base + openSuffix, color);
  };

  recolor(defaultFileIcon, defaultFileIcon, options.fileColor);
  recolorFolder(defaultFolderIcon, defaultFolderIcon, options.folderColor);
  recolorFolder(rootFolderIcon, rootFolderIcon, options.rootFolderColor);
  for (const clone of options.fileClones) {
    const base = fileCloneBase(clone);
    if (base) recolor(fileCloneIconName(clone.name), base, clone.color);
  }
  for (const clone of options.folderClones) {
    const base = folderCloneBase(clone);
    if (base) recolorFolder(folderCloneIconName(clone.name), base, clone.color);
  }

  for (const [name, svg] of icons) icons.set(name, applySvgEffects(svg, options.opacity, options.saturation));
  return icons;
};
