import { describe, expect, it } from 'vitest';
import { clickBehind, countdownEnds, pressHome, type BehindState } from '../src/core/rules/view';

const full: BehindState = { view: 'full', auto: false, first: null };

describe('Full, Compact and clicks on the app behind', () => {
  it('one click behind changes nothing (a missed click is safe)', () => {
    const { state } = clickBehind(full, 1000, 5, false);
    expect(state.view).toBe('full');
  });

  it('a second click behind steps into Compact for a moment', () => {
    const one = clickBehind(full, 1000, 5, false).state;
    const two = clickBehind(one, 3000, 5, false);
    expect(two.state).toEqual({ view: 'compact', auto: true, first: null });
    expect(two.restart).toBe(true);
  });

  it('a double-click counts as one click', () => {
    const one = clickBehind(full, 1000, 5, false).state;
    expect(clickBehind(one, 1200, 5, false).state.view).toBe('full');
  });

  it('two clicks far apart are two single clicks', () => {
    const one = clickBehind(full, 1000, 5, false).state;
    const late = clickBehind(one, 20_000, 5, false).state;
    expect(late.view).toBe('full');
    expect(clickBehind(late, 22_000, 5, false).state.view).toBe('compact');
  });

  it('switched off, or with something open, clicks behind never step away', () => {
    const one = clickBehind(full, 1000, 0, false).state;
    expect(clickBehind(one, 3000, 0, false).state.view).toBe('full');
    const busy = clickBehind(clickBehind(full, 1000, 5, true).state, 3000, 5, true).state;
    expect(busy.view).toBe('full');
  });

  it('the click that closes a panel never counts: open → click (closes) → click → still Full', () => {
    const closing = clickBehind(full, 1000, 5, true).state; // that click closed the panel
    expect(closing.first).toBeNull();
    const next = clickBehind(closing, 3000, 5, false).state;
    expect(next.view).toBe('full');
    expect(clickBehind(next, 5000, 5, false).state.view).toBe('compact');
  });

  it('more clicks behind keep the countdown going; when it ends Full comes back', () => {
    const compact: BehindState = { view: 'compact', auto: true, first: null };
    expect(clickBehind(compact, 5000, 5, false).restart).toBe(true);
    expect(countdownEnds(compact).view).toBe('full');
  });

  it('Compact you chose with the Compact key stays: no countdown, clicks behind leave it', () => {
    const chosen = pressHome(full);
    expect(chosen).toEqual({ view: 'compact', auto: false, first: null });
    expect(clickBehind(chosen, 1000, 5, false).restart).toBe(false);
    expect(countdownEnds(chosen).view).toBe('compact');
  });

  it('Home or the Full key in Compact brings Full back at once', () => {
    expect(pressHome({ view: 'compact', auto: true, first: null }).view).toBe('full');
  });
});
