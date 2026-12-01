// @vitest-environment jsdom
import { afterEach, expect, it } from 'vitest';
import { palettes, restoreAccent, saveAccent, saveCardStyle } from './accent';

afterEach(() => {
  localStorage.clear();
  restoreAccent();
});

it('restores a palette and its card style after reloading', () => {
  const root = document.documentElement;
  const palette = palettes[2];
  saveAccent(palette.color);
  saveCardStyle('outline');
  root.removeAttribute('style');
  delete root.dataset.cardStyle;
  restoreAccent();
  expect(root.style.getPropertyValue('--dashboard-secondary')).toBe(palette.secondary);
  expect(root.dataset.cardStyle).toBe('outline');
});

it('replaces a palette with a custom color and restores defaults on reset', () => {
  const style = document.documentElement.style;
  saveAccent(palettes[1].color);
  saveAccent('#ba3444');
  expect(style.getPropertyValue('--dashboard-secondary')).toBe('');
  expect(restoreAccent()).toBe('#ba3444');
  saveAccent('');
  expect(restoreAccent()).toBe('');
  expect(style.getPropertyValue('--dashboard-secondary')).toBe(palettes[0].secondary);
});
