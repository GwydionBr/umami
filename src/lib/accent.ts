import { getItem, removeItem, setItem } from './storage';

const key = 'umami-accent-color';

export function applyAccent(value: unknown) {
  const color = typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value) ? value : '';
  const root = document.documentElement;
  if (color) root.style.setProperty('--dashboard-accent', color);
  else root.style.removeProperty('--dashboard-accent');
  return color;
}

export function restoreAccent() {
  return applyAccent(getItem(key));
}

export function saveAccent(value: string) {
  const color = applyAccent(value);
  if (color) setItem(key, color);
  else removeItem(key);
}
