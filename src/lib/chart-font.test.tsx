import { act, renderHook } from '@testing-library/react';
import { afterEach, expect, test } from 'vitest';
import { notifyAppearanceChange } from './chart-colors';
import { useChartFont } from './chart-font';

afterEach(() => {
  document.body.style.fontFamily = '';
});

test('follows the page font', async () => {
  const { result } = renderHook(() => useChartFont());
  await act(async () => {});

  document.body.style.fontFamily = 'Geist';
  await act(async () => notifyAppearanceChange());

  expect(result.current).toBe('Geist');
});
