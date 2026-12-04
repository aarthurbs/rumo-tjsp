import { useEffect } from 'react';
import { useSettings } from '../db/store';

/**
 * Puts the theme setting on <html data-theme>, where the CSS tokens switch, and tints the browser bar to match.
 * A copy in localStorage lets index.html apply it before the first paint, so light-theme users see no dark flash.
 */
export function ThemeSync() {
  const theme = useSettings()?.theme;
  useEffect(() => {
    if (!theme) return;
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('rumo-theme', theme);
    const background = getComputedStyle(document.body).backgroundColor;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', background);
  }, [theme]);
  return null;
}
