import { describe, expect, it } from 'vitest';
import { opensBetween, usageLine, usagePath, type UsageScreen } from '../src/core/rules/usage';

const home = (): UsageScreen => ({
  welcome: false, adding: false, menuOpen: false, shelf: null, ritual: null, tool: null, book: null,
  lanes: { left: { quick: null, panel: null }, right: { quick: null, panel: null } }, pinned: [],
});
const withPeek = (quick: string, side: 'left' | 'right' = 'left'): UsageScreen => {
  const s = home();
  s.lanes[side].quick = quick;
  return s;
};

describe('the view log (spec 2026-12-13)', () => {
  it('a small sheet opening is one open, with its module and its tab (G7)', () => {
    expect(opensBetween(home(), withPeek('journal:day'))).toEqual([{ event: 'open', what: 'peek', module: 'journal', tab: 'day' }]);
  });

  it('a re-render with the same screen writes nothing', () => {
    expect(opensBetween(withPeek('journal:day'), withPeek('journal:day'))).toEqual([]);
  });

  it('closing writes nothing; opening again counts again', () => {
    expect(opensBetween(withPeek('journal:day'), home())).toEqual([]);
    expect(opensBetween(home(), withPeek('journal:day'))).toHaveLength(1);
  });

  it('a side switching from one module to another counts as an open', () => {
    expect(opensBetween(withPeek('journal:day'), withPeek('calendar:month'))).toEqual([{ event: 'open', what: 'peek', module: 'calendar', tab: 'month' }]);
  });

  it('the same module moving to its other page on the same side is not a new open, but a view of that tab (G7)', () => {
    expect(opensBetween(withPeek('journal:day'), withPeek('journal:month'))).toEqual([{ event: 'view', what: 'peek', module: 'journal', tab: 'month' }]);
  });

  it('the tools module carries its page: Settings and Help are different things', () => {
    const settings = home(); settings.lanes.left.panel = { module: 'tools', page: 'settings' };
    const help = home(); help.lanes.left.panel = { module: 'tools', page: 'keys' };
    expect(opensBetween(home(), settings)).toEqual([{ event: 'open', what: 'panel:settings', module: 'tools' }]);
    expect(opensBetween(settings, help)).toEqual([{ event: 'open', what: 'panel:keys', module: 'tools' }]);
  });

  it('an expanded sheet is a panel', () => {
    const s = home();
    s.lanes.right.panel = { module: 'calendar' };
    expect(opensBetween(home(), s)).toEqual([{ event: 'open', what: 'panel', module: 'calendar' }]);
  });

  it('a full page carries its page, and moving Month → day counts', () => {
    const month = { ...home(), book: { page: 'month', module: 'journal' } };
    const day = { ...home(), book: { page: 'day', module: 'journal' } };
    expect(opensBetween(home(), month)).toEqual([{ event: 'open', what: 'book:month', module: 'journal' }]);
    expect(opensBetween(month, day)).toEqual([{ event: 'open', what: 'book:day', module: 'journal' }]);
  });

  it('a ritual moving from ui.ritual into the full page is one open', () => {
    const asked = { ...home(), ritual: { id: 'closeDay' } };
    const moved = { ...home(), book: { page: 'day', module: 'journal', ritual: 'closeDay' } };
    expect(opensBetween(home(), asked)).toEqual([{ event: 'open', what: 'ritual:closeDay' }]);
    expect(opensBetween(asked, moved)).toEqual([]);
  });

  it('finishing a ritual on a full page writes nothing (the page was there all along)', () => {
    const day = { ...home(), book: { page: 'day', module: 'journal' } };
    const closing = { ...home(), book: { page: 'day', module: 'journal', ritual: 'closeDay' } };
    expect(opensBetween(day, closing)).toEqual([{ event: 'open', what: 'ritual:closeDay' }]);
    expect(opensBetween(closing, day)).toEqual([]);
  });

  it('a ritual opened from Home is only the ritual, and leaving it to its page writes nothing', () => {
    const closing = { ...home(), book: { page: 'day', module: 'journal', ritual: 'closeDay' } };
    expect(opensBetween(home(), closing)).toEqual([{ event: 'open', what: 'ritual:closeDay' }]);
    expect(opensBetween(closing, { ...home(), book: { page: 'day', module: 'journal' } })).toEqual([]);
  });

  it('the shelf carries its module, and moving to another module counts', () => {
    expect(opensBetween({ ...home(), shelf: 'journal' }, { ...home(), shelf: 'calendar' })).toEqual([{ event: 'open', what: 'shelf', module: 'calendar' }]);
  });

  it('Close the day going on to Close the week counts', () => {
    const day = { ...home(), book: { page: 'day', ritual: 'closeDay' } };
    const week = { ...home(), book: { page: 'month', ritual: 'weekClose' } };
    expect(opensBetween(day, week)).toEqual([{ event: 'open', what: 'ritual:weekClose' }]);
  });

  it('a tool carries its page (Search is tool:search)', () => {
    expect(opensBetween(home(), { ...home(), tool: { module: 'tools', page: 'search' } })).toEqual([{ event: 'open', what: 'tool:search', module: 'tools' }]);
  });

  it('cards, the shelf, the menu, the add line and Welcome', () => {
    const all = { ...home(), pinned: ['focus'], shelf: 'journal', menuOpen: true, adding: true, welcome: true };
    expect(opensBetween(null, all).map((e) => e.what)).toEqual(['welcome', 'adding', 'card:focus', 'shelf', 'menu']);
    expect(opensBetween(null, all).find((e) => e.what === 'shelf')?.module).toBe('journal');
  });

  it('an id that is not a code name is logged as other, never as itself', () => {
    const odd = { ...home(), book: { page: '2026-12-13 my notes', module: 'C:/Users' } };
    expect(opensBetween(home(), odd)).toEqual([{ event: 'open', what: 'other' }]);
  });

  it('a line has only at, event, what and module', () => {
    const line = JSON.parse(usageLine(new Date('2026-12-13T16:00:00Z'), { event: 'open', what: 'peek', module: 'journal' }));
    expect(Object.keys(line).sort()).toEqual(['at', 'event', 'module', 'what']);
    expect(JSON.parse(usageLine(new Date(), { event: 'hidden' }))).not.toHaveProperty('what');
  });

  it('one file per month and device', () => {
    expect(usagePath(new Date(2026, 11, 13, 23, 0), 'pc-zbkl')).toBe('.dashboard/usage/2026-12.pc-zbkl.jsonl');
  });
});
