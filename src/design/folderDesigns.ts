import { DEFAULT_FOLDER_COLOR, DEFAULT_ROOT_FOLDER_COLOR } from '../core/config';
import { cloneFolderDesign } from './clone';
import * as m from './motives';
import type { FolderDesign } from './types';

/**
 * Papka ikonlari dizayni. Kalit = `src/core/icons/folderIcons.ts` dagi `name`,
 * shuningdek standart `folder` va `folder-root`.
 */
const base: Record<string, FolderDesign> = {
  folder: { color: DEFAULT_FOLDER_COLOR },
  'folder-root': { color: DEFAULT_ROOT_FOLDER_COLOR, motive: { grid: m.RING } },

  'folder-src': { color: '#43a047', motive: { grid: m.CODE } }, // green 600
  'folder-dist': { color: '#e53935', motive: { grid: m.ARROW_DOWN } }, // red 600
  'folder-components': { color: '#afb42b', motive: { grid: m.SQUARES } }, // lime 700
  'folder-images': { color: '#009688', motive: { grid: m.PICTURE } }, // teal 500
  'folder-assets': { color: '#ffa000', motive: { grid: m.DIAMOND } }, // amber 700
  'folder-public': { color: '#00acc1', motive: { grid: m.GLOBE } }, // cyan 600
  'folder-test': { color: '#7cb342', motive: { grid: m.CHECK } }, // light-green 600
  'folder-docs': { color: '#2196f3', motive: { grid: m.LINES } }, // blue 500
  'folder-config': { color: '#607d8b', motive: { grid: m.GEAR } }, // blue-grey 500
  'folder-scripts': { color: '#5c6bc0', motive: { grid: m.TERMINAL } }, // indigo 400
  'folder-utils': { color: '#8d6e63', motive: { grid: m.HAMMER } }, // brown 400
  'folder-styles': { color: '#ec407a', motive: { grid: m.HASH } }, // pink 400
  'folder-api': { color: '#fb8c00', motive: { grid: m.ARROWS } }, // orange 600
  'folder-node': { color: '#689f38', motive: { grid: m.CUBE } }, // light-green 700
  'folder-git': { color: '#f4511e', motive: { grid: m.BRANCH } }, // deep-orange 600
  'folder-github': { color: '#616161', motive: { text: 'GH' } }, // grey 700
  'folder-vscode': { color: '#1e88e5', motive: { text: 'VS' } }, // blue 600
  'folder-hooks': { color: '#ab47bc', motive: { grid: m.HOOK } }, // purple 400
  'folder-pages': { color: '#7986cb', motive: { grid: m.PAGE } }, // indigo 300
  'folder-routes': { color: '#26a69a', motive: { grid: m.ROUTE } }, // teal 400
  'folder-services': { color: '#7e57c2', motive: { grid: m.BOLT } }, // deep-purple 400
  'folder-store': { color: '#ff7043', motive: { text: 'ST' } }, // deep-orange 400
  'folder-types': { color: '#1976d2', motive: { text: '{}' } }, // blue 700
  'folder-models': { color: '#e57373', motive: { grid: m.CUBE } }, // red 300
  'folder-layouts': { color: '#0097a7', motive: { grid: m.LAYOUT } }, // cyan 700
  'folder-i18n': { color: '#039be5', motive: { text: 'AZ' } }, // light-blue 600
  'folder-database': { color: '#ffb300', motive: { grid: m.DATABASE } }, // amber 600
  'folder-server': { color: '#546e7a', motive: { grid: m.SERVER } }, // blue-grey 600
  'folder-client': { color: '#00897b', motive: { grid: m.MONITOR } }, // teal 600
  'folder-temp': { color: '#9e9e9e', motive: { grid: m.HOURGLASS } }, // grey 500
};

/** Icon pack papkalari: ko'pchiligi build vaqtidagi clone (shakl o'sha, rang boshqa). */
const packs: Record<string, FolderDesign> = {
  'folder-react-components': cloneFolderDesign(base['folder-components'], '#00bcd4'), // cyan 500
  'folder-redux': { color: '#7e57c2', motive: { text: 'RX' } }, // deep-purple 400
  'folder-vue-components': cloneFolderDesign(base['folder-components'], '#66bb6a'), // green 400
  'folder-vue-store': cloneFolderDesign(base['folder-store'], '#ffb300'), // amber 600
  'folder-angular': { color: '#e53935', motive: { text: 'NG' } }, // red 600
  'folder-nest-modules': { color: '#d81b60', motive: { grid: m.CUBE } }, // pink 600
};

export const folderDesigns: Record<string, FolderDesign> = { ...base, ...packs };
