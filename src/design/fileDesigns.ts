import { DEFAULT_FILE_COLOR } from '../core/config';
import { lighten } from './color';
import * as mark from './marks';
import { DOCUMENT, GEAR, LOCK } from './shapes';
import type { FileDesign } from './types';

const label = (text: string, color: string, textColor?: string): FileDesign => ({
  kind: 'label',
  text,
  color,
  textColor,
});

/**
 * Fayl ikonlari dizayni. Ranglar Material Design palitrasidan (shade nomi izohda).
 * Kalit = `src/core/icons/fileIcons.ts` dagi `name`.
 */
export const fileDesigns: Record<string, FileDesign> = {
  // Standart fayl
  file: { kind: 'shape', grid: DOCUMENT, colors: { a: DEFAULT_FILE_COLOR, b: lighten(DEFAULT_FILE_COLOR, 0.5) } },

  // Dasturlash tillari
  typescript: label('TS', '#1e88e5'), // blue 600
  'typescript-def': label('DTS', '#0288d1'), // light-blue 700
  javascript: label('JS', '#fdd835'), // yellow 600
  'react-js': label('JSX', '#00acc1'), // cyan 600
  'react-ts': label('TSX', '#00838f'), // cyan 800
  python: label('PY', '#1565c0', '#ffd54f'), // blue 800 + amber 300
  java: label('JV', '#e64a19'), // deep-orange 700
  c: label('C', '#0277bd'), // light-blue 800
  cpp: label('C++', '#3949ab'), // indigo 600
  csharp: label('C#', '#8e24aa'), // purple 600
  go: label('GO', '#26c6da'), // cyan 400
  rust: label('RS', '#ff7043'), // deep-orange 400
  php: label('PHP', '#7986cb'), // indigo 300
  ruby: label('RB', '#d32f2f'), // red 700
  kotlin: label('KT', '#7e57c2'), // deep-purple 400
  swift: label('SW', '#fb8c00'), // orange 600
  dart: label('DA', '#03a9f4'), // light-blue 500
  lua: label('LUA', '#283593'), // indigo 800
  shell: label('SH', '#43a047'), // green 600
  powershell: label('PS', '#0d47a1'), // blue 900
  sql: label('SQL', '#ff8f00'), // amber 800

  // Web
  html: label('<>', '#ef6c00'), // orange 800
  css: label('CSS', '#5c6bc0'), // indigo 400
  sass: label('SC', '#ec407a'), // pink 400
  vue: label('VUE', '#66bb6a'), // green 400
  svelte: label('SV', '#f4511e'), // deep-orange 600

  // Ma'lumot / hujjat
  json: label('{}', '#ffb300'), // amber 600
  yaml: label('YML', '#ef5350'), // red 400
  xml: label('XML', '#f57c00'), // orange 700
  toml: label('TML', '#8d6e63'), // brown 400
  markdown: label('MD', '#29b6f6'), // light-blue 400
  pdf: label('PDF', '#c62828'), // red 800
  log: label('LOG', '#78909c'), // blue-grey 400

  // Media / arxiv
  image: { kind: 'mark', mark: mark.IMAGE, color: '#009688' }, // teal 500
  font: label('AA', '#e57373'), // red 300
  archive: { kind: 'mark', mark: mark.ZIPPER, color: '#ffa000' }, // amber 700

  // Maxsus fayllar
  git: { kind: 'mark', mark: mark.BRANCH, color: '#f4511e' }, // deep-orange 600
  npm: label('NPM', '#e53935'), // red 600
  lock: { kind: 'shape', grid: LOCK, colors: { a: '#ffca28' } }, // amber 400
  env: label('ENV', '#fbc02d'), // yellow 700
  docker: label('DK', '#2196f3'), // blue 500
  license: label('LIC', '#f9a825'), // yellow 800
  readme: { kind: 'mark', mark: mark.INFO, color: '#1e88e5' }, // blue 600
  changelog: label('CHG', '#689f38'), // light-green 700
  tsconfig: { kind: 'shape', grid: GEAR, colors: { a: '#42a5f5' } }, // blue 400
  settings: { kind: 'shape', grid: GEAR, colors: { a: '#90a4ae' } }, // blue-grey 300
  test: { kind: 'mark', mark: mark.CHECK, color: '#7cb342' }, // light-green 600
};
