import { describe, expect, it } from 'vitest';
import { isDark, isThemeChoice } from '../src/core/rules/theme';

const at = (h: number, m = 0) => new Date(2026, 10, 20, h, m);

describe('theme (Settings → Theme, decided 20 Nov)', () => {
  it('Day and night: light from 06.00, dark from 18.00', () => {
    expect(isDark('daynight', at(5, 59), false)).toBe(true);
    expect(isDark('daynight', at(6, 0), false)).toBe(false);
    expect(isDark('daynight', at(17, 59), true)).toBe(false);
    expect(isDark('daynight', at(18, 0), false)).toBe(true);
    expect(isDark('daynight', at(23, 30), false)).toBe(true);
  });
  it('Follow Windows uses the Windows setting; Light and Dark always', () => {
    expect(isDark('system', at(12), true)).toBe(true);
    expect(isDark('system', at(22), false)).toBe(false);
    expect(isDark('light', at(22), true)).toBe(false);
    expect(isDark('dark', at(12), false)).toBe(true);
  });
  it('unknown saved values are not choices (they fall back to Day and night)', () => {
    expect(isThemeChoice('auto')).toBe(false);
    expect(isThemeChoice('daynight')).toBe(true);
  });
});
