import { type Palette, useTheme } from '@umami/react-zen';
import { notifyAppearanceChange } from './chart-colors';
import { getItem, removeItem, setItem } from './storage';

const key = 'umami-accent-color';

export function applyAccent(value: unknown) {
  const color = typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value) ? value : '';
  const root = document.documentElement;
  if (color) root.style.setProperty('--dashboard-accent', color);
  else root.style.removeProperty('--dashboard-accent');
  const palette = palettes.find(option => option.color === (color || palettes[0].color));
  if (palette) root.style.setProperty('--dashboard-secondary', palette.secondary);
  else root.style.removeProperty('--dashboard-secondary');
  notifyAppearanceChange();
  return color;
}

export function restoreAccent() {
  applyCardStyle(getItem('umami-card-style'));
  cardRadius.restore();
  density.restore();
  font.restore();
  motion.restore();
  restoreGreyTone();
  return applyAccent(getItem(key));
}

export function saveAccent(value: string) {
  const color = applyAccent(value);
  if (color) setItem(key, color);
  else removeItem(key);
}

export const palettes = [
  { name: 'Atlantic', color: '#2856bc', secondary: '#20a4ad' },
  { name: 'Laguna', color: '#087d72', secondary: '#a2c85d' },
  { name: 'Studio', color: '#794ac7', secondary: '#ee84ab' },
  { name: 'Terracotta', color: '#ad512e', secondary: '#e6b254' },
  { name: 'Cassis', color: '#983c78', secondary: '#ae83da' },
  { name: 'Graphite', color: '#526076', secondary: '#8dabb4' },
] as const;

export const cardStyles = ['gradient', 'outline', 'paper', 'glass'] as const;
export type CardStyle = (typeof cardStyles)[number];

function applyCardStyle(value: unknown): CardStyle {
  const style = cardStyles.find(option => option === value) ?? 'gradient';
  document.documentElement.dataset.cardStyle = style;
  return style;
}

export function saveCardStyle(style: CardStyle) {
  setItem('umami-card-style', applyCardStyle(style));
}

/** A saved choice that CSS reads from a data attribute on `<html>`. The default sets no attribute. */
function rootOption<T extends string>(
  options: readonly T[],
  defaultOption: T,
  attribute: string,
  storageKey: string,
  onApply?: () => void,
) {
  const parse = (value: unknown) => options.find(option => option === value) ?? defaultOption;

  function apply(value: unknown) {
    const option = parse(value);
    const { dataset } = document.documentElement;
    if (option === defaultOption) delete dataset[attribute];
    else dataset[attribute] = option;
    onApply?.();
    return option;
  }

  return {
    get: () => parse(document.documentElement.dataset[attribute]),
    restore: () => apply(getItem(storageKey)),
    save(value: T) {
      const option = apply(value);
      if (option === defaultOption) removeItem(storageKey);
      else setItem(storageKey, option);
    },
  };
}

/** Corner radius for cards; `auto` lets each card style keep its own. */
export const cardRadii = ['auto', 'sharp', 'soft', 'round'] as const;
export type CardRadius = (typeof cardRadii)[number];
const cardRadius = rootOption(cardRadii, 'auto', 'cardRadius', 'umami-card-radius');
export const getCardRadius = cardRadius.get;
export const saveCardRadius = cardRadius.save;

/** Spacing inside pages. Buttons and fields keep their size. */
export const densities = ['compact', 'comfortable', 'spacious'] as const;
export type Density = (typeof densities)[number];
const density = rootOption(densities, 'comfortable', 'density', 'umami-density');
export const getDensity = density.get;
export const saveDensity = density.save;

/** Interface fonts, loaded in the root layout. */
export const fonts = ['inter', 'geist', 'manrope', 'system'] as const;
export type Font = (typeof fonts)[number];
const font = rootOption(fonts, 'inter', 'font', 'umami-font', notifyAppearanceChange);
export const getFont = font.get;
export const saveFont = font.save;

/** Zen's grey scales. Slate is the default because the dashboard's blue-grey look was built on it. */
export const greyTones = ['slate', 'gray', 'zinc', 'neutral', 'stone'] as const satisfies Palette[];
export type GreyTone = (typeof greyTones)[number];
export const defaultGreyTone: GreyTone = 'slate';
// Zen stores the palette under this key and applies it before the first paint.
const greyToneKey = 'zen.palette';

function restoreGreyTone() {
  const stored = localStorage.getItem(greyToneKey);
  if (!greyTones.includes(stored as GreyTone)) saveGreyTone(defaultGreyTone);
}

export function saveGreyTone(tone: GreyTone) {
  if (!greyTones.includes(tone)) return;
  useTheme.getState().setPalette(tone);
}

/** Animations: `auto` follows the system's reduced-motion setting, `off` stops them everywhere. */
export const motionModes = ['auto', 'off'] as const;
export type MotionMode = (typeof motionModes)[number];
export const MOTION_EVENT = 'umami-motion-change';
const motion = rootOption(motionModes, 'auto', 'motion', 'umami-motion', () =>
  window.dispatchEvent(new Event(MOTION_EVENT)),
);
export const getMotion = motion.get;
export const saveMotion = motion.save;

/** Ready-made looks that set palette, grey tone, card style and corners together. */
export interface Preset {
  name: string;
  color: string;
  secondary: string;
  greyTone: GreyTone;
  cardStyle: CardStyle;
  cardRadius: CardRadius;
}

function preset(
  name: string,
  paletteName: (typeof palettes)[number]['name'],
  greyTone: GreyTone,
  cardStyle: CardStyle,
  cardRadius: CardRadius,
): Preset {
  const { color, secondary } = palettes.find(option => option.name === paletteName) ?? palettes[0];
  return { name, color, secondary, greyTone, cardStyle, cardRadius };
}

export const presets: Preset[] = [
  preset('Classic', 'Atlantic', 'slate', 'gradient', 'auto'),
  preset('Aurora', 'Studio', 'zinc', 'glass', 'round'),
  preset('Minimal', 'Graphite', 'neutral', 'outline', 'sharp'),
  preset('Sunset', 'Terracotta', 'stone', 'paper', 'soft'),
  preset('Lagoon', 'Laguna', 'gray', 'glass', 'soft'),
  preset('Velvet', 'Cassis', 'zinc', 'paper', 'round'),
];

export function applyPreset(choice: Preset) {
  saveAccent(choice.color);
  saveGreyTone(choice.greyTone);
  saveCardStyle(choice.cardStyle);
  saveCardRadius(choice.cardRadius);
}

/** The preset that matches the current look, if any. */
export function findPreset(look: {
  color: string;
  greyTone: string;
  cardStyle: string;
  cardRadius: string;
}) {
  const color = (look.color || palettes[0].color).toLowerCase();
  return presets.find(
    option =>
      option.color === color &&
      option.greyTone === look.greyTone &&
      option.cardStyle === look.cardStyle &&
      option.cardRadius === look.cardRadius,
  );
}
