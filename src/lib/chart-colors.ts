import { useTheme } from '@umami/react-zen';
import { colord } from 'colord';
import { useEffect, useMemo, useReducer } from 'react';
import { getThemeColors, type ThemeColorOverrides } from '@/lib/colors';

/** Fired on window whenever the accent colour or card style changes at runtime. */
export const APPEARANCE_EVENT = 'umami:appearance';

// Chart.js draws on a canvas and can't read CSS variables, so charts get the resolved colours.
const sources: Record<Exclude<keyof ThemeColorOverrides, 'secondary'>, string> = {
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

  const secondary = readSecondary();
  if (secondary) colors.secondary = secondary;

  return colors;
}

/** The palette's second colour, lifted in dark mode the way the accent is. */
function readSecondary(): string | undefined {
  const root = document.documentElement;
  const value = root.style.getPropertyValue('--dashboard-secondary').trim();
  if (!value || !colord(value).isValid()) return undefined;
  const isDark = root.dataset.theme === 'dark' || root.classList.contains('dark');
  return isDark ? colord(value).lighten(0.1).toHex() : colord(value).toHex();
}

const gradientCache = new WeakMap<object, Map<string, CanvasGradient>>();
const gradientColors = new WeakMap<object, string>();

/** The plain colour of a chart fill, for places that can't show a gradient such as the legend. */
export function getFillColor(fill: unknown): string | undefined {
  if (typeof fill === 'string') return fill;
  return fill && typeof fill === 'object' ? gradientColors.get(fill) : undefined;
}

/**
 * A Chart.js background that fades from `color` at the top of the chart to a lighter tint
 * at the bottom. Falls back to the plain colour until the chart has been laid out.
 */
export function verticalFill(color: string, fade = 0.35) {
  return (context: { chart?: any }) => {
    const chart = context?.chart;
    const area = chart?.chartArea;
    const ctx = chart?.ctx;
    if (!area || typeof ctx?.createLinearGradient !== 'function') return color;

    let cache = gradientCache.get(chart);
    if (!cache) {
      cache = new Map();
      gradientCache.set(chart, cache);
    }
    const key = `${color}|${area.top}|${area.bottom}`;
    let gradient = cache.get(key);
    if (!gradient) {
      if (cache.size > 24) cache.clear();
      const base = colord(color);
      gradient = ctx.createLinearGradient(0, area.bottom, 0, area.top) as CanvasGradient;
      gradient.addColorStop(0, base.alpha(base.alpha() * fade).toRgbString());
      gradient.addColorStop(1, color);
      gradientColors.set(gradient, color);
      cache.set(key, gradient);
    }
    return gradient;
  };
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
