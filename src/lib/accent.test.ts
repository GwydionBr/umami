// @vitest-environment jsdom
import { PALETTES } from '@umami/react-zen';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  cardStyles,
  defaultGreyTone,
  type GreyTone,
  greyTones,
  palettes,
  restoreAccent,
  saveAccent,
  saveCardStyle,
  saveGreyTone,
} from './accent';

const root = document.documentElement;

afterEach(() => {
  localStorage.clear();
  restoreAccent();
});

it('restores a palette and its card style after reloading', () => {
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
  const style = root.style;
  saveAccent(palettes[1].color);
  saveAccent('#ba3444');
  expect(style.getPropertyValue('--dashboard-secondary')).toBe('');
  expect(restoreAccent()).toBe('#ba3444');
  saveAccent('');
  expect(restoreAccent()).toBe('');
  expect(style.getPropertyValue('--dashboard-secondary')).toBe(palettes[0].secondary);
});

it('uses the default look when nothing is saved', () => {
  expect(restoreAccent()).toBe('');
  expect(root.style.getPropertyValue('--dashboard-accent')).toBe('');
  expect(root.style.getPropertyValue('--dashboard-secondary')).toBe(palettes[0].secondary);
  expect(root.dataset.cardStyle).toBe('gradient');
});

describe('rejects values that are not a 6-digit hex colour', () => {
  it.each([
    'red',
    '#fff',
    '#12345g',
    '#2856bc80',
    '2856bc',
    '#2856bc; --zen-primary: red',
    'url(https://example.com/x.png)',
  ])('%s', value => {
    saveAccent(palettes[3].color);
    saveAccent(value);
    expect(root.style.getPropertyValue('--dashboard-accent')).toBe('');
    expect(localStorage.getItem('umami-accent-color')).toBeNull();
  });
});

it('accepts upper-case hex from the colour picker', () => {
  saveAccent('#BA3444');
  expect(restoreAccent()).toBe('#BA3444');
});

it('ignores tampered or corrupt storage', () => {
  localStorage.setItem('umami-accent-color', JSON.stringify('expression(alert(1))'));
  localStorage.setItem('umami-card-style', JSON.stringify('neon'));
  expect(restoreAccent()).toBe('');
  expect(root.dataset.cardStyle).toBe('gradient');

  localStorage.setItem('umami-accent-color', '{not json');
  localStorage.setItem('umami-card-style', JSON.stringify(42));
  expect(restoreAccent()).toBe('');
  expect(root.dataset.cardStyle).toBe('gradient');
});

it.each(cardStyles)('persists the %s card style', style => {
  saveCardStyle(style);
  delete root.dataset.cardStyle;
  restoreAccent();
  expect(root.dataset.cardStyle).toBe(style);
});

it('defines palettes with unique names and valid colours', () => {
  const hex = /^#[0-9a-f]{6}$/;
  expect(new Set(palettes.map(p => p.name)).size).toBe(palettes.length);
  expect(new Set(palettes.map(p => p.color)).size).toBe(palettes.length);
  for (const palette of palettes) {
    expect(palette.color).toMatch(hex);
    expect(palette.secondary).toMatch(hex);
  }
});

describe('grey tones', () => {
  it('starts on slate when no grey tone is saved', () => {
    localStorage.clear();
    restoreAccent();
    expect(root.dataset.palette).toBe('slate');
    expect(localStorage.getItem('zen.palette')).toBe('slate');
  });

  it.each(greyTones)('keeps a saved %s grey tone', tone => {
    saveGreyTone(tone);
    restoreAccent();
    expect(root.dataset.palette).toBe(tone);
    expect(localStorage.getItem('zen.palette')).toBe(tone);
  });

  it('replaces an unknown stored grey tone with the default', () => {
    localStorage.setItem('zen.palette', 'purple');
    restoreAccent();
    expect(root.dataset.palette).toBe(defaultGreyTone);
  });

  it('ignores an unknown grey tone', () => {
    saveGreyTone('stone');
    saveGreyTone('purple' as GreyTone);
    expect(root.dataset.palette).toBe('stone');
  });

  it('offers every Zen grey scale', () => {
    expect([...greyTones].sort()).toEqual([...PALETTES].sort());
  });
});

it('tells the charts when the accent colour changes', () => {
  const listener = vi.fn();
  window.addEventListener('umami:appearance', listener);
  saveAccent(palettes[3].color);
  window.removeEventListener('umami:appearance', listener);
  expect(listener).toHaveBeenCalled();
});
