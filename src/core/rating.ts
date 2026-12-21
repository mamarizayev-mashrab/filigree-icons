/**
 * When to ask for a Marketplace rating: once, after the theme has been in real use for a while.
 * Pure logic (no VS Code API), so it can be unit tested.
 */

export type RatingState = {
  /** First activation, in ms since epoch. */
  firstUseAt?: number;
  /** Number of VS Code sessions the extension has been activated in. */
  sessions: number;
  /** The prompt was shown (answered or not): never show it again. */
  asked: boolean;
};

export const RATING_MIN_DAYS = 7;
export const RATING_MIN_SESSIONS = 5;
const DAY = 24 * 60 * 60 * 1000;

export const shouldAskForRating = (state: RatingState, now: number, themeActive: boolean): boolean =>
  !state.asked &&
  themeActive &&
  state.firstUseAt !== undefined &&
  now - state.firstUseAt >= RATING_MIN_DAYS * DAY &&
  state.sessions >= RATING_MIN_SESSIONS;

/** Activations closer together than this are one session (several windows opened at once). */
export const SESSION_GAP_MS = 60 * 60 * 1000;

/**
 * Session count after an activation at `now`. Every VS Code window activates the extension, so
 * activations within `SESSION_GAP_MS` of the last counted one do not count again.
 */
export const countSession = (sessions: number, lastSessionAt: number | undefined, now: number) =>
  lastSessionAt !== undefined && now - lastSessionAt >= 0 && now - lastSessionAt < SESSION_GAP_MS
    ? { sessions, counted: false }
    : { sessions: sessions + 1, counted: true };

export const EXTENSION_ID = 'mamarizayev-mashrab.filigree-icons';

/**
 * Review page of the store the editor installs extensions from: the VS Code Marketplace for
 * VS Code itself (`vscode`, `vscode-insiders` URI schemes), Open VSX for other editors (VSCodium, ...).
 */
export const reviewUrl = (uriScheme: string): string => {
  const [publisher, name] = EXTENSION_ID.split('.');
  return uriScheme === 'vscode' || uriScheme === 'vscode-insiders'
    ? `https://marketplace.visualstudio.com/items?itemName=${EXTENSION_ID}&ssr=false#review-details`
    : `https://open-vsx.org/extension/${publisher}/${name}/reviews`;
};
