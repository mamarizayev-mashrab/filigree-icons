import { describe, expect, it } from 'vitest';
import { RATING_MIN_DAYS, RATING_MIN_SESSIONS, reviewUrl, shouldAskForRating } from '../src/core/rating';

const DAY = 24 * 60 * 60 * 1000;
const start = Date.UTC(2026, 0, 1);
const ready = { firstUseAt: start, sessions: RATING_MIN_SESSIONS, asked: false };
const later = start + RATING_MIN_DAYS * DAY;

describe('rating prompt', () => {
  it('asks after enough days and sessions while the theme is active', () => {
    expect(shouldAskForRating(ready, later, true)).toBe(true);
  });

  it('never asks twice', () => {
    expect(shouldAskForRating({ ...ready, asked: true }, later + 100 * DAY, true)).toBe(false);
  });

  it('waits for enough days and enough sessions', () => {
    expect(shouldAskForRating(ready, later - 1, true)).toBe(false);
    expect(shouldAskForRating({ ...ready, sessions: RATING_MIN_SESSIONS - 1 }, later, true)).toBe(false);
    expect(shouldAskForRating({ ...ready, firstUseAt: undefined }, later, true)).toBe(false);
  });

  it('does not ask people who do not use the theme', () => {
    expect(shouldAskForRating(ready, later, false)).toBe(false);
  });

  it('opens the review page of the right store', () => {
    expect(reviewUrl('vscode')).toBe(
      'https://marketplace.visualstudio.com/items?itemName=mamarizayev-mashrab.filigree-icons&ssr=false#review-details',
    );
    expect(reviewUrl('vscode-insiders')).toContain('marketplace.visualstudio.com');
    expect(reviewUrl('vscodium')).toBe('https://open-vsx.org/extension/mamarizayev-mashrab/filigree-icons/reviews');
  });
});
