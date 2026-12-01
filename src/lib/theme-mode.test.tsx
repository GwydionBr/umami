import { act, renderHook } from '@testing-library/react';
import { useTheme } from '@umami/react-zen';
import { beforeEach, expect, test, vi } from 'vitest';
import { ThemeSetting } from '@/app/(main)/settings/preferences/ThemeSetting';
import { render, screen } from '@/test/render';
import { getStoredThemeMode, setThemeMode, THEME_MODE_KEY, useSyncThemeMode } from './theme-mode';

const root = document.documentElement;
let osDark = false;
let listeners: Array<() => void> = [];

function setOsTheme(dark: boolean) {
  osDark = dark;
  act(() => {
    for (const listener of listeners) listener();
  });
}

beforeEach(() => {
  localStorage.clear();
  osDark = false;
  listeners = [];
  vi.spyOn(window, 'matchMedia').mockImplementation(
    query =>
      ({
        get matches() {
          return osDark;
        },
        media: query,
        addEventListener: (_: string, listener: () => void) => listeners.push(listener),
        removeEventListener: (_: string, listener: () => void) => {
          listeners = listeners.filter(item => item !== listener);
        },
      }) as unknown as MediaQueryList,
  );
  useTheme.getState().setTheme('light');
  localStorage.clear();
});

const theme = () => useTheme.getState().theme;

test('follows the system theme by default', () => {
  osDark = true;
  renderHook(() => useSyncThemeMode());

  expect(getStoredThemeMode()).toBe('system');
  expect(theme()).toBe('dark');
  expect(root.classList.contains('dark')).toBe(true);
});

test('switches live when the operating system changes in system mode', () => {
  renderHook(() => useSyncThemeMode());
  expect(theme()).toBe('light');

  setOsTheme(true);
  expect(theme()).toBe('dark');
  expect(root.dataset.theme).toBe('dark');

  setOsTheme(false);
  expect(theme()).toBe('light');
});

test('ignores operating system changes when a fixed theme is chosen', () => {
  renderHook(() => useSyncThemeMode());

  act(() => setThemeMode('light'));
  setOsTheme(true);

  expect(theme()).toBe('light');
  expect(listeners).toHaveLength(0);
});

test('keeps the light or dark choice made before system mode existed', () => {
  localStorage.setItem('theme', 'dark');
  renderHook(() => useSyncThemeMode());

  expect(getStoredThemeMode()).toBe('dark');
  expect(theme()).toBe('dark');

  setOsTheme(false);
  expect(theme()).toBe('dark');
});

test('system mode forgets the stored theme so the next load resolves it from the OS', () => {
  renderHook(() => useSyncThemeMode());

  act(() => setThemeMode('dark'));
  expect(localStorage.getItem('theme')).toBe('dark');

  act(() => setThemeMode('system'));
  expect(localStorage.getItem(THEME_MODE_KEY)).toBe('system');
  expect(localStorage.getItem('theme')).toBeNull();

  setOsTheme(true);
  expect(localStorage.getItem('theme')).toBeNull();
});

test('ignores an unknown saved mode', () => {
  localStorage.setItem(THEME_MODE_KEY, 'sepia');

  expect(getStoredThemeMode()).toBe('system');
});

test('the preference buttons switch between light, system and dark', async () => {
  osDark = true;
  renderHook(() => useSyncThemeMode());
  const { user } = render(<ThemeSetting />);

  expect(screen.getAllByRole('button')).toHaveLength(3);

  await user.click(screen.getByRole('button', { name: 'Light' }));
  expect(theme()).toBe('light');
  expect(localStorage.getItem(THEME_MODE_KEY)).toBe('light');

  await user.click(screen.getByRole('button', { name: 'System' }));
  expect(theme()).toBe('dark');
  expect(localStorage.getItem(THEME_MODE_KEY)).toBe('system');
});
