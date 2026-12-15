import type { Grid } from './pixel';

/* All shapes are 16×16. 'a' = main color, 'b' = secondary color. */

/** Rounded square (12×12) for labeled file icons. */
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

/** Wider square (14×12) for 3-letter labels. */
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

/** Default file: a page with a folded corner. */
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

/** Closed folder. */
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

/** Open folder: 'b' = back wall (darker), 'a' = front flap. */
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

/** Gear (settings files). */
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

/** Padlock (lock files). */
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
