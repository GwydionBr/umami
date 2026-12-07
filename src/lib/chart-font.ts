import { useEffect, useState } from 'react';
import { APPEARANCE_EVENT } from './chart-colors';

const fallback = 'Inter';

/** The page's font for charts. A canvas doesn't inherit it or redraw once a web font has loaded. */
export function useChartFont() {
  const [family, setFamily] = useState(fallback);

  useEffect(() => {
    let latest = 0;

    async function update() {
      latest += 1;
      const request = latest;
      const next = getComputedStyle(document.body).fontFamily || fallback;
      // A font that fails to load falls back to the next one in the list.
      await document.fonts?.load(`12px ${next}`).catch(() => {});
      if (request === latest) setFamily(next);
    }

    update();
    window.addEventListener(APPEARANCE_EVENT, update);
    return () => {
      latest = -1;
      window.removeEventListener(APPEARANCE_EVENT, update);
    };
  }, []);

  return family;
}
