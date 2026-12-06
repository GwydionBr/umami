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
  applyCardRadius(getItem(radiusKey));
  applyMotion(getItem(motionKey));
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

/** Corner radius for cards; `auto` lets each card style keep its own. */
export const cardRadii = ['auto', 'sharp', 'soft', 'round'] as const;
export type CardRadius = (typeof cardRadii)[number];
const radiusKey = 'umami-card-radius';

function applyCardRadius(value: unknown): CardRadius {
  const radius = cardRadii.find(option => option === value) ?? 'auto';
  const root = document.documentElement;
  if (radius === 'auto') delete root.dataset.cardRadius;
  else root.dataset.cardRadius = radius;
  return radius;
}

export function getCardRadius(): CardRadius {
  return cardRadii.find(option => option === document.documentElement.dataset.cardRadius) ?? 'auto';
}

export function saveCardRadius(radius: CardRadius) {
  const applied = applyCardRadius(radius);
  if (applied === 'auto') removeItem(radiusKey);
  else setItem(radiusKey, applied);
}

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
const motionKey = 'umami-motion';
export const MOTION_EVENT = 'umami-motion-change';

function applyMotion(value: unknown): MotionMode {
  const mode = motionModes.find(option => option === value) ?? 'auto';
  const root = document.documentElement;
  if (mode === 'auto') delete root.dataset.motion;
  else root.dataset.motion = mode;
  window.dispatchEvent(new Event(MOTION_EVENT));
  return mode;
}

export function getMotion(): MotionMode {
  return motionModes.find(option => option === document.documentElement.dataset.motion) ?? 'auto';
}

export function saveMotion(mode: MotionMode) {
  const applied = applyMotion(mode);
  if (applied === 'auto') removeItem(motionKey);
  else setItem(motionKey, applied);
}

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
