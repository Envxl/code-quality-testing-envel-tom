import { useEffect, useState } from 'react';

const STORAGE_KEY = 'theme';

export function useTheme() {
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem(STORAGE_KEY) || 'system';
  });

  useEffect(() => {
    const root = document.documentElement;
    const mediaQuery =
      typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-color-scheme: dark)') : null;

    const applyTheme = (currentTheme) => {
      const isDark = currentTheme === 'dark' || (currentTheme === 'system' && Boolean(mediaQuery?.matches));

      root.classList.toggle('dark', isDark);
    };

    applyTheme(theme);
    localStorage.setItem(STORAGE_KEY, theme);

    if (!mediaQuery) {
      return;
    }

    const handleSystemChange = () => {
      if (theme === 'system') {
        applyTheme('system');
      }
    };

    mediaQuery.addEventListener('change', handleSystemChange);
    return () => mediaQuery.removeEventListener('change', handleSystemChange);
  }, [theme]);

  return { theme, setTheme };
}
