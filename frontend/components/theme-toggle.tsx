'use client';

import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  if (!mounted) {
    return (
      <button
        type="button"
        aria-label="Toggle theme"
        className="h-9 min-w-9 rounded-lg border border-slate-300 opacity-70 dark:border-slate-700"
      />
    );
  }

  const isDark = resolvedTheme === 'dark';

  return (
    <button
      type="button"
      onClick={() =>
        setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')
      }
      className="flex h-9 min-w-9 items-center justify-center rounded-lg border border-slate-300 bg-white text-lg transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"
      aria-label={isDark ? 'Switch to bright mode' : 'Switch to night mode'}
      title={
        resolvedTheme === 'dark' ? 'Light mode' : 'Dark mode'
      }
    >
      {isDark ? '☀️' : '🌙'}
    </button>
  );
}
