import { useEffect, useState } from 'react';

const STORAGE_KEY = 'theme';
export type Theme = 'light' | 'dark' | 'system';

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(() => {
    const storedTheme = localStorage.getItem(STORAGE_KEY);
    return storedTheme === 'light' || storedTheme === 'dark' || storedTheme === 'system' ? storedTheme : 'system';
  });

  useEffect(() => {
    const root = document.documentElement;
    const mediaQuery =
      typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-color-scheme: dark)') : null;

    const applyTheme = (currentTheme: Theme): void => {
      const isDark = currentTheme === 'dark' || (currentTheme === 'system' && Boolean(mediaQuery?.matches));
      root.classList.toggle('dark', isDark);
    };

    applyTheme(theme);
    localStorage.setItem(STORAGE_KEY, theme);

    if (!mediaQuery) return undefined;

    const handleSystemChange = (): void => {
      if (theme === 'system') applyTheme('system');
    };

    mediaQuery.addEventListener('change', handleSystemChange);
    return () => mediaQuery.removeEventListener('change', handleSystemChange);
  }, [theme]);

  return { theme, setTheme };
}
