import { fileCloneIconName, folderCloneIconName, getDefaultConfig, type SvgOptions, svgOptions } from '../core/config';
import { defaultFileIcon, defaultFolderIcon, openSuffix, rootFolderIcon } from '../core/constants';
import { fileCloneBase, folderCloneBase } from '../core/generateManifest';
import { saturate } from './color';
import { cloneFileDesign, cloneFolderDesign } from './clone';
import { fileDesigns } from './fileDesigns';
import { folderDesigns } from './folderDesigns';
import { renderFile, renderFolder } from './render';
import type { FileDesign, FolderDesign } from './types';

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

/** Sozlamalardagi ranglar qo'llangan barcha dizaynlar: fayl va papka (yopiq holat). */
export const resolveDesigns = (options: SvgOptions = svgOptions(getDefaultConfig())) => {
  const files: Record<string, FileDesign> = {
    ...fileDesigns,
    [defaultFileIcon]: cloneFileDesign(fileDesigns[defaultFileIcon], options.fileColor),
  };
  const folders: Record<string, FolderDesign> = {
    ...folderDesigns,
    [defaultFolderIcon]: cloneFolderDesign(folderDesigns[defaultFolderIcon], options.folderColor),
    [rootFolderIcon]: cloneFolderDesign(folderDesigns[rootFolderIcon], options.rootFolderColor),
  };
  for (const clone of options.fileClones) {
    const base = fileCloneBase(clone);
    if (base) files[fileCloneIconName(clone.name)] = cloneFileDesign(fileDesigns[base], clone.color);
  }
  for (const clone of options.folderClones) {
    const base = folderCloneBase(clone);
    if (base) folders[folderCloneIconName(clone.name)] = cloneFolderDesign(folderDesigns[base], clone.color);
  }
  return { files, folders };
};

/**
 * Barcha ikonlarni SVG matn sifatida yasaydi: nom → svg.
 * Standart ranglar, clone'lar, shaffoflik va to'yinganlik sozlamalardan olinadi.
 */
export const buildIcons = (options: SvgOptions = svgOptions(getDefaultConfig())): Map<string, string> => {
  const icons = new Map<string, string>();
  const add = (name: string, svg: string) =>
    icons.set(name, applySvgEffects(svg, options.opacity, options.saturation));

  const { files, folders } = resolveDesigns(options);
  for (const [name, design] of Object.entries(files)) add(name, renderFile(design));
  for (const [name, design] of Object.entries(folders)) {
    add(name, renderFolder(design, false));
    add(name + openSuffix, renderFolder(design, true));
  }
  return icons;
};
