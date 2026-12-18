// A4 (foundation B1.0): "open a day" has one way, ctx.openDay (the other side follows when linked,
// else the Journal's Day panel, else the Calendar's Month). Places don't code it themselves.
import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? files(join(dir, f)) : [join(dir, f)]));

// The Day panel's own ‹ › steps move within the panel; features/shell/navigate.svelte.ts is where openDay lives (G6); the Journal's
// module.ts fills "the day page" role (G2), which openDay asks for.
const ALLOWED = ['DayPanel.svelte', 'shell/navigate.svelte.ts', 'journal/module.ts'];

describe('open a day (A4)', () => {
  it('nothing opens a dated Journal day by hand: it calls ctx.openDay', () => {
    const bad = files('src')
      .filter((f) => /\.(svelte|ts)$/.test(f) && !ALLOWED.some((a) => f.replaceAll('\\', '/').endsWith(a)))
      .filter((f) => /\.open\('journal', 'day', [^)]/.test(readFileSync(f, 'utf8')));
    expect(bad).toEqual([]);
  });
});
