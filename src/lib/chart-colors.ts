import { useTheme } from '@umami/react-zen';
import { colord } from 'colord';
import { useEffect, useMemo, useReducer } from 'react';
import { getThemeColors, type ThemeColorOverrides } from '@/lib/colors';

/** Fired on window whenever the accent colour or card style changes at runtime. */
export const APPEARANCE_EVENT = 'umami:appearance';

// Chart.js draws on a canvas and can't read CSS variables, so charts get the resolved colours.
const sources: Record<keyof ThemeColorOverrides, string> = {
  primary: 'var(--zen-primary)',
  text: 'var(--zen-fg-muted)',
  line: 'var(--zen-border)',
  fill: 'var(--zen-surface-sunken)',
};

let canvasContext: CanvasRenderingContext2D | null | undefined;

function canResolve() {
  return (
    typeof window !== 'undefined' &&
    typeof CSS !== 'undefined' &&
    typeof CSS.supports === 'function' &&
    CSS.supports('color', 'color-mix(in srgb, red, blue)')
  );
}

function toHex(color: string): string | undefined {
  if (colord(color).isValid()) return colord(color).toHex();

  // Modern colour syntaxes (oklch, color(srgb …)) are converted by drawing one pixel.
  if (canvasContext === undefined) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 1;
    canvasContext = canvas.getContext('2d', { willReadFrequently: true });
  }
  if (!canvasContext) return undefined;

  canvasContext.clearRect(0, 0, 1, 1);
  canvasContext.fillStyle = '#000';
  canvasContext.fillStyle = color;
  canvasContext.fillRect(0, 0, 1, 1);
  const [r, g, b] = canvasContext.getImageData(0, 0, 1, 1).data;
  return colord({ r, g, b }).toHex();
}

/** The current UI colours (accent, grey tone, light or dark) as hex values for charts. */
export function readChartColors(): ThemeColorOverrides {
  if (!canResolve()) return {};

  const probe = document.createElement('span');
  probe.style.display = 'none';
  document.body.appendChild(probe);

  const colors: ThemeColorOverrides = {};
  for (const [key, value] of Object.entries(sources)) {
    probe.style.color = '';
    probe.style.color = value;
    const resolved = getComputedStyle(probe).color;
    const hex = resolved ? toHex(resolved) : undefined;
    if (hex) colors[key as keyof ThemeColorOverrides] = hex;
  }

  probe.remove();
  return colors;
}

export function notifyAppearanceChange() {
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(APPEARANCE_EVENT));
}

/** Chart colours that follow the accent colour, grey tone and light/dark theme. */
export function useThemeColors() {
  const theme = useTheme(state => state.theme);
  const palette = useTheme(state => state.palette);
  const [appearance, bump] = useReducer((count: number) => count + 1, 0);

  useEffect(() => {
    window.addEventListener(APPEARANCE_EVENT, bump);
    return () => window.removeEventListener(APPEARANCE_EVENT, bump);
  }, []);

  return useMemo(() => getThemeColors(theme, readChartColors()), [theme, palette, appearance]);
}
