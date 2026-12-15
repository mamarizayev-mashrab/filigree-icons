/**
 * Folder silhouettes on the 16×16 grid. Our own shapes: flat, one color, no outline.
 * Outer edges sit on whole pixels (x 1..15, y 3..13) so they render sharp at 16px,
 * and the folder leaves room below it for the symbol to overlap the bottom edge.
 */

/** Closed folder: a low tab on the left, body below. */
export const FOLDER_CLOSED =
  'M1 4a1 1 0 0 1 1-1h3.59a1 1 0 0 1 .7.29L7 4h7a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1Z';

/** Open folder: back wall (same outline as the closed folder), mostly hidden by the front flap. */
export const FOLDER_OPEN_BACK = FOLDER_CLOSED;

/** Open folder: front flap, tilted forward. A transparent gap separates it from the back wall. */
export const FOLDER_OPEN_FRONT =
  'M4.55 6.5h10.3a.65.65 0 0 1 .6.9L13.25 13H1.3l2.6-6.07a.7.7 0 0 1 .65-.43Z';

/** Width of the transparent gap between the front flap and the back wall. */
export const FOLDER_OPEN_GAP = 0.6;
