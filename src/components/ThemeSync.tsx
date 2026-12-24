'use client';

import { useEffect } from 'react';
import { usePreferences } from '@/lib/queries/profile';
import { applyTheme, THEME_KEY } from '@/lib/theme';

/** Applies the saved theme, and remembers it so the next page load paints it straight away. */
export function ThemeSync() {
  const theme = usePreferences().data?.theme;

  useEffect(() => {
    if (!theme) return;
    localStorage.setItem(THEME_KEY, theme);
    applyTheme(theme);
    if (theme !== 'system') return;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const update = () => applyTheme(theme);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, [theme]);

  return null;
}
