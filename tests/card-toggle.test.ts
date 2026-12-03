import { describe, expect, it } from 'vitest';
import { toggleSheet } from '../src/ui/cardPress';

const make = (quick: string | null, panel: string | null = null) => {
  const calls: string[] = [];
  const ctx = {
    view: { lanes: { left: { quick, panel: panel ? { module: panel } : null }, right: { quick: null, panel: null } } },
    peek: (m: string) => void calls.push(`peek ${m}`),
    close: (m?: string) => void calls.push(`close ${m}`),
  };
  return { ctx, calls };
};

describe('a Home card toggles its sheet (3 Dec)', () => {
  it('opens the sheet when it is closed', () => {
    const { ctx, calls } = make(null);
    toggleSheet(ctx, 'journal');
    expect(calls).toEqual(['peek journal']);
  });
  it('closes its own small sheet or panel on the next click', () => {
    const a = make('journal:day');
    toggleSheet(a.ctx, 'journal');
    expect(a.calls).toEqual(['close journal']);
    const b = make(null, 'focus');
    toggleSheet(b.ctx, 'focus');
    expect(b.calls).toEqual(['close focus']);
  });
  it("another module's sheet doesn't count", () => {
    const { ctx, calls } = make('calendar:week');
    toggleSheet(ctx, 'journal');
    expect(calls).toEqual(['peek journal']);
  });
});

import { sheetOpen } from '../src/core/rules/sheets';
describe('sheetOpen: is a module sheet open, on a page (the pill, 3 Dec)', () => {
  const lanes = (quick: string | null, panel: { module: string; page?: string } | null = null) => ({ left: { quick, panel }, right: { quick: null, panel: null } });
  it('matches the module, and the page when asked', () => {
    expect(sheetOpen(lanes('journal:timeline'), 'journal')).toBe(true);
    expect(sheetOpen(lanes('journal:timeline'), 'journal', 'timeline')).toBe(true);
    expect(sheetOpen(lanes('journal:day'), 'journal', 'timeline')).toBe(false); // another page: the pill switches it
    expect(sheetOpen(lanes(null, { module: 'calendar', page: 'coming' }), 'calendar', 'coming')).toBe(true);
    expect(sheetOpen(lanes(null), 'calendar')).toBe(false);
  });
});
