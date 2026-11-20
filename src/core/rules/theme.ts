// Which colour theme shows (decided 20 Nov, docs/00-compass.md §10 DM).
// Settings → Theme, per PC:
//   daynight  "Day and night" (default): light from 06.00, dark from 18.00. Depok is
//             near the equator, so the sun sets ~17.45–18.15 and rises ~05.30–06.00
//             all year; fixed hours match the sky. Windows 11 has no schedule of its own.
//   system    "Follow Windows": light or dark as Windows is set.
//   light / dark: always.

export type ThemeChoice = 'daynight' | 'system' | 'light' | 'dark';

export const THEME_CHOICES: readonly { id: ThemeChoice; label: string }[] = [
  { id: 'daynight', label: 'Day and night' },
  { id: 'system', label: 'Follow Windows' },
  { id: 'light', label: 'Light' },
  { id: 'dark', label: 'Dark' },
];

export const DARK_FROM = 18; // hour
export const LIGHT_FROM = 6; // hour

/** True when the dark theme should show at `now`. */
export function isDark(choice: ThemeChoice, now: Date, windowsDark: boolean): boolean {
  if (choice === 'dark') return true;
  if (choice === 'light') return false;
  if (choice === 'system') return windowsDark;
  const hour = now.getHours();
  return hour >= DARK_FROM || hour < LIGHT_FROM;
}

export function isThemeChoice(value: unknown): value is ThemeChoice {
  return THEME_CHOICES.some((c) => c.id === value);
}
