import type { Grid } from './pixel';

/* Barcha shakllar 16×16. 'a' = asosiy rang, 'b' = ikkinchi rang. */

/** Yumaloq burchakli kvadrat (12×12) — yorliqli fayl ikonlari uchun. */
export const BOX: Grid = [
  '................',
  '................',
  '...aaaaaaaaaa...',
  '..aaaaaaaaaaaa..',
  '..aaaaaaaaaaaa..',
  '..aaaaaaaaaaaa..',
  '..aaaaaaaaaaaa..',
  '..aaaaaaaaaaaa..',
  '..aaaaaaaaaaaa..',
  '..aaaaaaaaaaaa..',
  '..aaaaaaaaaaaa..',
  '..aaaaaaaaaaaa..',
  '..aaaaaaaaaaaa..',
  '...aaaaaaaaaa...',
  '................',
  '................',
];

/** Kengroq kvadrat (14×12) — 3 harfli yorliqlar uchun. */
export const WIDE_BOX: Grid = [
  '................',
  '................',
  '..aaaaaaaaaaaa..',
  '.aaaaaaaaaaaaaa.',
  '.aaaaaaaaaaaaaa.',
  '.aaaaaaaaaaaaaa.',
  '.aaaaaaaaaaaaaa.',
  '.aaaaaaaaaaaaaa.',
  '.aaaaaaaaaaaaaa.',
  '.aaaaaaaaaaaaaa.',
  '.aaaaaaaaaaaaaa.',
  '.aaaaaaaaaaaaaa.',
  '.aaaaaaaaaaaaaa.',
  '..aaaaaaaaaaaa..',
  '................',
  '................',
];

/** Standart fayl: buklangan burchakli varaq. */
export const DOCUMENT: Grid = [
  '................',
  '...aaaaaab......',
  '...aaaaaabb.....',
  '...aaaaaabbb....',
  '...aaaaaabbbb...',
  '...aaaaaaaaaa...',
  '...aaaaaaaaaa...',
  '...aaaaaaaaaa...',
  '...aaaaaaaaaa...',
  '...aaaaaaaaaa...',
  '...aaaaaaaaaa...',
  '...aaaaaaaaaa...',
  '...aaaaaaaaaa...',
  '...aaaaaaaaaa...',
  '...aaaaaaaaaa...',
  '................',
];

/** Yopiq papka. */
export const FOLDER: Grid = [
  '................',
  '................',
  '..aaaa..........',
  '.aaaaaaaaaaaaaa.',
  '.aaaaaaaaaaaaaa.',
  '.aaaaaaaaaaaaaa.',
  '.aaaaaaaaaaaaaa.',
  '.aaaaaaaaaaaaaa.',
  '.aaaaaaaaaaaaaa.',
  '.aaaaaaaaaaaaaa.',
  '.aaaaaaaaaaaaaa.',
  '.aaaaaaaaaaaaaa.',
  '.aaaaaaaaaaaaaa.',
  '..aaaaaaaaaaaa..',
  '................',
  '................',
];

/** Ochiq papka: 'b' = orqa devor (to'qroq), 'a' = old qopqoq. */
export const FOLDER_OPEN: Grid = [
  '................',
  '................',
  '..bbbb..........',
  '.bbbbbbbbbbbbbb.',
  '.bbbbbbbbbbbbbb.',
  '.bbbbbbbbbbbbbb.',
  '.bbaaaaaaaaaaaaa',
  '.bbaaaaaaaaaaaaa',
  '.bbaaaaaaaaaaaaa',
  '.baaaaaaaaaaaaa.',
  '.baaaaaaaaaaaaa.',
  '.baaaaaaaaaaaaa.',
  '.aaaaaaaaaaaaa..',
  '..aaaaaaaaaaa...',
  '................',
  '................',
];

/** Tishli g'ildirak (sozlama fayllari). */
export const GEAR: Grid = [
  '................',
  '......aaaa......',
  '......aaaa......',
  '..aa.aaaaaa.aa..',
  '..aaaaaaaaaaaa..',
  '...aaaaaaaaaa...',
  '.aaaaa....aaaaa.',
  '.aaaa......aaaa.',
  '.aaaa......aaaa.',
  '.aaaaa....aaaaa.',
  '...aaaaaaaaaa...',
  '..aaaaaaaaaaaa..',
  '..aa.aaaaaa.aa..',
  '......aaaa......',
  '......aaaa......',
  '................',
];

/** Qulf (lock fayllar). */
export const LOCK: Grid = [
  '................',
  '......aaaa......',
  '.....a....a.....',
  '.....a....a.....',
  '.....a....a.....',
  '...aaaaaaaaaa...',
  '...aaaaaaaaaa...',
  '...aaaaaaaaaa...',
  '...aaaa..aaaa...',
  '...aaaa..aaaa...',
  '...aaaaa.aaaa...',
  '...aaaaaaaaaa...',
  '...aaaaaaaaaa...',
  '...aaaaaaaaaa...',
  '...aaaaaaaaaa...',
  '................',
];
