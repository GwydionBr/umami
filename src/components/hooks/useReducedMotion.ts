import { useSyncExternalStore } from 'react';

import { MOTION_EVENT } from '@/lib/accent';

const QUERY = '(prefers-reduced-motion: reduce)';

function subscribe(onChange: () => void) {
  const media = window.matchMedia?.(QUERY);
  media?.addEventListener('change', onChange);
  window.addEventListener(MOTION_EVENT, onChange);
  return () => {
    media?.removeEventListener('change', onChange);
    window.removeEventListener(MOTION_EVENT, onChange);
  };
}

// True when the system asks for less motion or animations are switched off in the preferences.
function getSnapshot() {
  if (document.documentElement.dataset.motion === 'off') return true;
  return window.matchMedia?.(QUERY).matches ?? false;
}

// Match the server render during hydration before reading the browser setting.
function getServerSnapshot() {
  return false;
}

export function useReducedMotion() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
