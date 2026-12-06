import { colord } from 'colord';
import { THEME_COLORS } from '@/lib/constants';

export function hex6(str: string) {
  let h = 0x811c9dc5; // FNV-1a 32-bit offset
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = (h >>> 0) * 0x01000193; // FNV prime
  }
  // use lower 24 bits; pad to 6 hex chars
  return ((h >>> 0) & 0xffffff).toString(16).padStart(6, '0');
}

export const pick = (num: number, arr: any[]) => {
  return arr[num % arr.length];
};

export function clamp(num: number, min: number, max: number) {
  return num < min ? min : num > max ? max : num;
}

export function hex2RGB(color: string, min: number = 0, max: number = 255) {
  const c = color.replace(/^#/, '');
  const diff = max - min;

  const normalize = (num: number) => {
    return Math.floor((num / 255) * diff + min);
  };

  const r = normalize(parseInt(c.substring(0, 2), 16));
  const g = normalize(parseInt(c.substring(2, 4), 16));
  const b = normalize(parseInt(c.substring(4, 6), 16));

  return { r, g, b };
}

export function rgb2Hex(r: number, g: number, b: number, prefix = '') {
  const toHex = (n: number) => n.toString(16).padStart(2, '0');

  return `${prefix}${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function getPastel(color: string, factor: number = 0.5, prefix = '') {
  let { r, g, b } = hex2RGB(color);

  r = Math.floor((r + 255 * factor) / (1 + factor));
  g = Math.floor((g + 255 * factor) / (1 + factor));
  b = Math.floor((b + 255 * factor) / (1 + factor));

  return rgb2Hex(r, g, b, prefix);
}

export function getColor(seed: string, min: number = 0, max: number = 255) {
  const color = hex6(seed);
  const { r, g, b } = hex2RGB(color, min, max);

  return rgb2Hex(r, g, b);
}

export interface ThemeColorOverrides {
  primary?: string;
  text?: string;
  line?: string;
  fill?: string;
  /** The palette's second colour, used for comparison series. */
  secondary?: string;
}

export function getThemeColors(theme: string, overrides: ThemeColorOverrides = {}) {
  const themeColors = { ...THEME_COLORS[theme], ...overrides };
  const { primary, text, line, fill } = themeColors;
  const primaryColor = colord(primary);
  // Without a palette colour, compare with a hue far enough from the accent to tell apart.
  const secondaryColor = colord(overrides.secondary ?? primaryColor.rotate(150).toHex());

  return {
    colors: {
      theme: themeColors,
      chart: {
        text,
        line,
        grid: colord(line).alpha(0.5).toRgbString(),
        views: {
          hoverBackgroundColor: primaryColor.alpha(0.7).toRgbString(),
          backgroundColor: primaryColor.alpha(0.4).toRgbString(),
          borderColor: primaryColor.alpha(0.7).toRgbString(),
          hoverBorderColor: primaryColor.toRgbString(),
        },
        visitors: {
          hoverBackgroundColor: primaryColor.alpha(0.9).toRgbString(),
          backgroundColor: primaryColor.alpha(0.6).toRgbString(),
          borderColor: primaryColor.alpha(0.9).toRgbString(),
          hoverBorderColor: primaryColor.toRgbString(),
        },
        compare: {
          views: {
            backgroundColor: secondaryColor.alpha(0.6).toRgbString(),
            borderColor: secondaryColor.alpha(0.6).toRgbString(),
          },
          visitors: {
            backgroundColor: secondaryColor.toRgbString(),
            borderColor: secondaryColor.toRgbString(),
          },
        },
      },
      map: {
        baseColor: primary,
        fillColor: fill,
        strokeColor: primary,
        hoverColor: primary,
      },
    },
  };
}
