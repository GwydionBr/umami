import { useTheme } from '@umami/react-zen';
import { useEffect } from 'react';
import { create } from 'zustand';

export type ThemeMode = 'light' | 'dark' | 'system';

export const THEME_MODE_KEY = 'umami-theme-mode';
// Zen keeps the resolved light/dark theme here and reads it before React renders.
const ZEN_THEME_KEY = 'theme';
const DARK_QUERY = '(prefers-color-scheme: dark)';
const modes: ThemeMode[] = ['light', 'dark', 'system'];

const store = create<{ mode: ThemeMode }>(() => ({ mode: 'system' }));

function isMode(value: unknown): value is ThemeMode {
  return modes.includes(value as ThemeMode);
}

export function getSystemTheme(): 'light' | 'dark' {
  return window.matchMedia?.(DARK_QUERY).matches ? 'dark' : 'light';
}

/**
 * The saved mode. Someone who picked light or dark before this setting existed keeps it;
 * everyone else follows the system.
 */
export function getStoredThemeMode(): ThemeMode {
  const stored = localStorage.getItem(THEME_MODE_KEY);
  if (isMode(stored)) return stored;

  const legacy = localStorage.getItem(ZEN_THEME_KEY);
  return legacy === 'light' || legacy === 'dark' ? legacy : 'system';
}

function applyThemeMode(mode: ThemeMode) {
  useTheme.getState().setTheme(mode === 'system' ? getSystemTheme() : mode);

  // Without a stored theme Zen resolves the system theme on the next load, so it doesn't flash.
  if (mode === 'system') localStorage.removeItem(ZEN_THEME_KEY);
}

export function setThemeMode(mode: ThemeMode) {
  if (!isMode(mode)) return;
  localStorage.setItem(THEME_MODE_KEY, mode);
  store.setState({ mode });
  applyThemeMode(mode);
}

export function useThemeMode() {
  return { mode: store(state => state.mode), setThemeMode };
}

/** Applies the saved mode and, in system mode, follows the OS while the app is open. */
export function useSyncThemeMode() {
  const mode = store(state => state.mode);

  useEffect(() => {
    const saved = getStoredThemeMode();
    store.setState({ mode: saved });
    applyThemeMode(saved);
  }, []);

  useEffect(() => {
    if (mode !== 'system' || !window.matchMedia) return;

    const query = window.matchMedia(DARK_QUERY);
    const follow = () => applyThemeMode('system');
    query.addEventListener('change', follow);
    return () => query.removeEventListener('change', follow);
  }, [mode]);
}
