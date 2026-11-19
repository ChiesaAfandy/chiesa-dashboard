import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { NUDGE_ABOVE, RANK } from '../src/core/rules/ranks';

const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? files(join(dir, f)) : [join(dir, f)]));

describe('pill ranks', () => {
  it('are ordered as the table says', () => {
    const order = Object.values(RANK);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
  });
  it('reminders never go over events or Close the day', () => {
    expect(NUDGE_ABOVE).toBeGreaterThanOrEqual(RANK.eventLater);
  });
  it('no module writes a raw rank number (they use RANK)', () => {
    const raw = files('src/modules').filter((f) => /rank:\s*\d/.test(readFileSync(f, 'utf8')));
    expect(raw).toEqual([]);
  });
});
