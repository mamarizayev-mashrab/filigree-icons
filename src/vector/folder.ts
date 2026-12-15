/**
 * Folder silhouettes on the 16×16 grid. Our own shapes: flat, rounded, no outline.
 * Outer edges sit on whole pixels (x 1..15, y 2..14) so they render sharp at 16px.
 */

/** Closed folder: tab on the left, body below. */
export const FOLDER_CLOSED =
  'M1 3.5A1.5 1.5 0 0 1 2.5 2h3.79a1 1 0 0 1 .7.29L8.7 4h4.8A1.5 1.5 0 0 1 15 5.5v7a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 1 12.5Z';

/** Open folder: back wall (same outline as the closed folder). */
export const FOLDER_OPEN_BACK = FOLDER_CLOSED;

/** Open folder: front flap, tilted forward. */
export const FOLDER_OPEN_FRONT =
  'M3.62 7h11.66a.7.7 0 0 1 .67.9l-1.6 5.04A1.5 1.5 0 0 1 12.92 14H1.72a.7.7 0 0 1-.67-.9l1.9-5.6A.75.75 0 0 1 3.62 7Z';
