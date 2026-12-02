import { describe, expect, it } from 'vitest';
import { clickBehind, countdownEnds, pressHome, type BehindState } from '../src/core/rules/view';

const full: BehindState = { view: 'full', auto: false, first: null };

describe('Full, Quiet and clicks on the app behind', () => {
  it('one click behind changes nothing (a missed click is safe)', () => {
    const { state } = clickBehind(full, 1000, 5, false);
    expect(state.view).toBe('full');
  });

  it('a second click behind steps into Quiet for a moment', () => {
    const one = clickBehind(full, 1000, 5, false).state;
    const two = clickBehind(one, 3000, 5, false);
    expect(two.state).toEqual({ view: 'quiet', auto: true, first: null });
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
    expect(clickBehind(late, 22_000, 5, false).state.view).toBe('quiet');
  });

  it('switched off, or with something open, clicks behind never step away', () => {
    const one = clickBehind(full, 1000, 0, false).state;
    expect(clickBehind(one, 3000, 0, false).state.view).toBe('full');
    const busy = clickBehind(clickBehind(full, 1000, 5, true).state, 3000, 5, true).state;
    expect(busy.view).toBe('full');
  });

  it('more clicks behind keep the countdown going; when it ends Full comes back', () => {
    const quiet: BehindState = { view: 'quiet', auto: true, first: null };
    expect(clickBehind(quiet, 5000, 5, false).restart).toBe(true);
    expect(countdownEnds(quiet).view).toBe('full');
  });

  it('Quiet you chose with Home stays: no countdown, clicks behind leave it', () => {
    const chosen = pressHome(full);
    expect(chosen).toEqual({ view: 'quiet', auto: false, first: null });
    expect(clickBehind(chosen, 1000, 5, false).restart).toBe(false);
    expect(countdownEnds(chosen).view).toBe('quiet');
  });

  it('Home in Quiet brings Full back at once', () => {
    expect(pressHome({ view: 'quiet', auto: true, first: null }).view).toBe('full');
  });
});
