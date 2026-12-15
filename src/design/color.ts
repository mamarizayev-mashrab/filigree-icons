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

const rgbToHsl = ([r, g, b]: number[]): [number, number, number] => {
  const [rn, gn, bn] = [r / 255, g / 255, b / 255];
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h: number;
  if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
  else if (max === gn) h = (bn - rn) / d + 2;
  else h = (rn - gn) / d + 4;
  return [h / 6, s, l];
};

const hslToRgb = ([h, s, l]: number[]): number[] => {
  if (s === 0) return [l * 255, l * 255, l * 255];
  const hue = (p: number, q: number, t: number) => {
    const tt = t < 0 ? t + 1 : t > 1 ? t - 1 : t;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  return [hue(p, q, h + 1 / 3), hue(p, q, h), hue(p, q, h - 1 / 3)].map((c) => c * 255);
};

/** To'yinganlikni o'zgartiradi: factor=1 → o'zgarishsiz, 0 → kulrang. */
export const saturate = (hex: string, factor: number): string => {
  if (factor === 1) return hex.toLowerCase();
  const [h, s, l] = rgbToHsl(toRgb(hex));
  return toHex(hslToRgb([h, s * factor, l]));
};

/** Fon ustidagi belgi uchun kontrastli rang: och fonga to'q, to'q fonga och. */
export const contrastOn = (bg: string): string =>
  luminance(bg) > 0.45 ? darken(bg, 0.72) : lighten(bg, 0.85);
