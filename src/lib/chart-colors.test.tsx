import { act, renderHook } from '@testing-library/react';
import { useTheme } from '@umami/react-zen';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { saveAccent } from './accent';
import { readChartColors, useThemeColors } from './chart-colors';
import { THEME_COLORS } from './constants';

// jsdom can't compute CSS variables or colour-mix, so the browser's answers are stubbed:
// each CSS variable resolves to whatever `css` currently holds for it.
let css: Record<string, string>;

beforeEach(() => {
  css = {
    'var(--zen-primary)': 'rgb(40, 86, 188)',
    'var(--zen-fg-muted)': 'rgb(100, 116, 139)',
    'var(--zen-border)': 'rgb(214, 222, 234)',
    'var(--zen-surface-sunken)': 'rgb(241, 245, 249)',
  };
  vi.stubGlobal('CSS', { supports: () => true });
  vi.spyOn(window, 'getComputedStyle').mockImplementation(
    element => ({ color: css[(element as HTMLElement).style.color] ?? '' }) as CSSStyleDeclaration,
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
  localStorage.clear();
});

test('reads the UI colours as hex for the charts', () => {
  expect(readChartColors()).toEqual({
    primary: '#2856bc',
    text: '#64748b',
    line: '#d6deea',
    fill: '#f1f5f9',
  });
});

test('leaves out colours the browser could not resolve', () => {
  css['var(--zen-border)'] = '';

  expect(readChartColors()).not.toHaveProperty('line');
});

test('falls back to the built-in colours where CSS colours are not supported', () => {
  vi.stubGlobal('CSS', undefined);
  const { result } = renderHook(() => useThemeColors());

  expect(readChartColors()).toEqual({});
  expect(result.current.colors.theme.primary).toBe(THEME_COLORS.light.primary);
});

test('charts pick up a new accent colour without remounting', () => {
  const { result } = renderHook(() => useThemeColors());
  expect(result.current.colors.theme.primary).toBe('#2856bc');

  css['var(--zen-primary)'] = 'rgb(173, 81, 46)';
  act(() => saveAccent('#ad512e'));

  expect(result.current.colors.theme.primary).toBe('#ad512e');
  expect(result.current.colors.map.baseColor).toBe('#ad512e');
});

test('charts pick up a new grey tone', () => {
  const { result } = renderHook(() => useThemeColors());

  css['var(--zen-border)'] = 'rgb(214, 211, 209)';
  act(() => useTheme.getState().setPalette('stone'));

  expect(result.current.colors.chart.line).toBe('#d6d3d1');
});

test('charts pick up light and dark switches', () => {
  act(() => useTheme.getState().setTheme('light'));
  const { result } = renderHook(() => useThemeColors());

  css['var(--zen-primary)'] = 'rgb(160, 182, 235)';
  act(() => useTheme.getState().setTheme('dark'));

  expect(result.current.colors.theme.primary).toBe('#a0b6eb');
  act(() => useTheme.getState().setTheme('light'));
});

test('stops listening once the chart is gone', () => {
  const remove = vi.spyOn(window, 'removeEventListener');
  const { unmount } = renderHook(() => useThemeColors());

  unmount();

  expect(remove).toHaveBeenCalledWith('umami:appearance', expect.any(Function));
});
