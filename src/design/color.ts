const toRgb = (hex: string): [number, number, number] => {
  const h = hex.replace('#', '');
  return [0, 2, 4].map((i) => Number.parseInt(h.slice(i, i + 2), 16)) as [number, number, number];
};

const toHex = (rgb: number[]): string =>
  `#${rgb.map((c) => Math.round(Math.min(255, Math.max(0, c))).toString(16).padStart(2, '0')).join('')}`;

/** Ikki rangni aralashtiradi: t=0 → a, t=1 → b. */
export const mix = (a: string, b: string, t: number): string => {
  const ca = toRgb(a);
  const cb = toRgb(b);
  return toHex(ca.map((c, i) => c + (cb[i] - c) * t));
};

/** Nisbiy yorqinlik (WCAG), 0..1 */
export const luminance = (hex: string): number => {
  const [r, g, b] = toRgb(hex).map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/** Sof oq/qora ishlatmaymiz — fon rangining och yoki to'q tusi. */
export const lighten = (hex: string, t = 0.82) => mix(hex, '#ffffff', t);
export const darken = (hex: string, t = 0.7) => mix(hex, '#000000', t);

/** Fon ustidagi belgi uchun kontrastli rang: och fonga to'q, to'q fonga och. */
export const contrastOn = (bg: string): string =>
  luminance(bg) > 0.45 ? darken(bg, 0.72) : lighten(bg, 0.85);
