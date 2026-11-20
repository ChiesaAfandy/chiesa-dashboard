// Puts the chosen theme on <html data-theme>, in every window (the dashboard,
// Capture and Report all call startTheme). Rule: core/rules/theme.ts.
// It checks every 30 s (Day and night) and follows Windows when asked; a switch
// while the app is open fades over a second (tokens.css .theme-switching).

import { isDark, isThemeChoice, type ThemeChoice } from '../core/rules/theme';

const KEY = 'device';

function choice(): ThemeChoice {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? '{}').theme;
    return isThemeChoice(saved) ? saved : 'daynight';
  } catch {
    return 'daynight';
  }
}

let fadeTimer: ReturnType<typeof setTimeout> | undefined;

/** Sets data-theme from the choice; `fade` when it changes while you look at it. */
export function applyTheme(fade = true): void {
  const root = document.documentElement;
  const windowsDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
  const want = isDark(choice(), new Date(), windowsDark) ? 'dark' : 'light';
  if (root.dataset.theme === want) return;
  if (fade && root.dataset.theme) {
    root.classList.add('theme-switching');
    clearTimeout(fadeTimer);
    fadeTimer = setTimeout(() => root.classList.remove('theme-switching'), 1100);
  }
  root.dataset.theme = want;
}

/** Starts following the theme. Returns a stop function. */
export function startTheme(): () => void {
  applyTheme(false);
  const timer = setInterval(() => applyTheme(), 30_000);
  const media = window.matchMedia?.('(prefers-color-scheme: dark)');
  const onMedia = () => applyTheme();
  media?.addEventListener('change', onMedia);
  // Another window (or Settings) changed the choice.
  const onStorage = (event: StorageEvent) => { if (event.key === KEY) applyTheme(); };
  window.addEventListener('storage', onStorage);
  return () => {
    clearInterval(timer);
    media?.removeEventListener('change', onMedia);
    window.removeEventListener('storage', onStorage);
  };
}
