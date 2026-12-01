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
  return color;
}

export function restoreAccent() {
  applyCardStyle(getItem('umami-card-style'));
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

export const cardStyles = ['gradient', 'outline', 'paper'] as const;
export type CardStyle = (typeof cardStyles)[number];

function applyCardStyle(value: unknown): CardStyle {
  const style = cardStyles.find(option => option === value) ?? 'gradient';
  document.documentElement.dataset.cardStyle = style;
  return style;
}

export function saveCardStyle(style: CardStyle) {
  setItem('umami-card-style', applyCardStyle(style));
}
