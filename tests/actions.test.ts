// G3 · Actions (spec 2026-12-18-actions): modules bring their own actions; the doors follow which modules are on,
// what's open, and what the item is. Built with every module set up (tests/actions-setup.ts).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { itemActionsFor, shownActions, withLines, type ActionWorld } from '../src/core/commandList';
import { isInTop3 } from '../src/core/format/day';
import { parseDoc } from '../src/core/format/doc';
import { outside } from '../src/modules/calendar/outside/feeds.svelte';
import { putRow } from '../src/modules/journal/parts/rows';
import { rowAsk } from '../src/modules/journal/parts/rowAsk.svelte';
import { sampleDay, sampleFiles, sampleYesterday } from '../src/platform/sample';
import { selectItem, selectedItem } from '../src/ui/contextItems';
import { everyModule, standIn } from './actions-setup';

const closed: ActionWorld = { filled: () => true, isOpen: () => false };
const ids = (sources: ReturnType<typeof everyModule>['sources'], world = closed) => shownActions(sources, world).map(({ action }) => action.id);
const TODAY = '2026-11-20';

describe('modules bring their actions (B4.3)', () => {
  it('the Journal, the Calendar and Focus each bring theirs; nothing else changes when one is off (C1.4)', () => {
    const all = everyModule().sources;
    expect(Object.fromEntries(all.map((s) => [s.id, s.actions.filter((a) => typeof a.where !== 'object').map((a) => a.id)]))).toEqual({
      journal: ['close-day'], calendar: ['calendars-settings', 'calendars-refresh', 'calendar-journal'], focus: ['focus'],
    });
    for (const off of ['journal', 'calendar', 'focus']) {
      const left = everyModule({ [off]: false }).sources;
      expect(left.map((s) => s.id)).not.toContain(off);
      for (const s of left) expect(s.actions.map((a) => a.id)).toEqual(all.find((x) => x.id === s.id)!.actions.map((a) => a.id));
    }
  });

  it('"Show / Hide the Journal on the Calendar" shows only while the Calendar is open (pick 5)', () => {
    const { sources } = everyModule();
    expect(ids(sources)).not.toContain('calendar-journal');
    expect(ids(sources, { filled: () => true, isOpen: (m) => m === 'calendar' })).toContain('calendar-journal');
  });

  it('Refresh outside calendars shows only with an outside calendar', () => {
    const { sources } = everyModule();
    const kept = [...outside.feeds]; // the browser preview's two sample calendars
    try {
      outside.feeds.length = 0;
      expect(ids(sources)).not.toContain('calendars-refresh');
      outside.feeds.push({ id: 'w', name: 'Work' } as never);
      expect(ids(sources)).toContain('calendars-refresh');
    } finally {
      outside.feeds.splice(0, outside.feeds.length, ...kept);
    }
  });

  it('Outside calendars… opens Settings at the Calendar section (ctx.openSettings)', () => {
    const { ctx, ran } = standIn();
    const { sources } = everyModule({}, ctx);
    shownActions(sources, closed).find(({ action }) => action.id === 'calendars-settings')!.action.run();
    expect(ran).toContainEqual(['openSettings', 'Calendar']);
  });

  it('with the Journal off, an outside event offers nothing (its capture route is gone)', () => {
    const event = { date: TODAY, time: '09.00', end: '09.30', title: 'Team standup', kind: 'event', module: 'calendar', outside: { id: 'w', name: 'Work', colour: '', mark: 'W', home: true } };
    const on = standIn();
    expect(itemActionsFor(everyModule({}, on.ctx).sources, { kind: 'outside-event', item: event }, closed).map((e) => e.label)).toEqual(["Write in today's log"]);
    const off = standIn();
    (off.ctx as unknown as Record<string, unknown>).routeCapture = () => null; // nobody fills "capture into"
    expect(itemActionsFor(everyModule({ journal: false }, off.ctx).sources, { kind: 'outside-event', item: event }, closed)).toEqual([]);
  });
});

describe("a line's actions: right-click and Ctrl+K (picks 3, 6)", () => {
  /** Mounts the rows of a page in the row store, as JournalRow does (a timer's line never is). */
  function mount(date: string, text: string) {
    const doc = parseDoc(text);
    const entries = doc.lines.map((l) => l.entry).filter((e) => !!e?.id);
    const removers = entries.filter((e) => e!.mark !== 'focus').map((e) => putRow({ date, id: e!.id! }, { entry: e!, inTop3: isInTop3(doc, e!.id!) }));
    return { entries: entries.map((e) => e!), unmount: () => removers.forEach((r) => r()) };
  }
  const fixture: Record<string, string[]> = JSON.parse(readFileSync(new URL('./fixtures/right-click-1.16.0.json', import.meta.url), 'utf8'));
  /** The line's own part of a 1.16.0 menu: between "Report this…" and the quick menu, with its lines. */
  const own = (menu: string[]) => {
    const end = menu.indexOf('Capture a line [Ctrl+Alt+.]');
    return end > 2 ? menu.slice(2, end - 1) : [];
  };
  const menuOf = (sources: ReturnType<typeof everyModule>['sources'], date: string, id: string) =>
    withLines(itemActionsFor(sources, { kind: 'line', item: { date, id } }, closed)).map((e) => (e === 'line' ? '---' : `${e.label}${e.keys ? ` [${e.keys}]` : ''}`));

  const today = sampleDay(TODAY);
  const changed = today.replace('- [ ] Buy vitamins', '- [-] Buy vitamins').replace('- Phaser fits', '  - Phaser fits');
  const yesterday = '2026-11-19';
  const pages: Array<[string, string, string]> = [
    ['Day', TODAY, today],
    ['Day after changes', TODAY, changed],
    ['Yesterday', yesterday, sampleYesterday(TODAY)],
    ['Someday', 'someday', sampleFiles(TODAY)['Journal/Someday.md']],
  ];
  for (const [name, date, text] of pages) {
    it(`right-click on every line of ${name} lists the same items, order and lines as 1.16.0`, () => {
      const { sources } = everyModule();
      const { entries, unmount } = mount(date, text);
      try {
        let compared = 0;
        for (const entry of entries) {
          const key = Object.keys(fixture).find((k) => k.startsWith(`${name} · `) && entry.text.startsWith(k.slice(name.length + 3)));
          if (!key) continue;
          expect(menuOf(sources, date, entry.id!), key).toEqual(own(fixture[key]));
          compared++;
        }
        expect(compared).toBeGreaterThan(1);
      } finally {
        unmount();
      }
    });
  }

  it('Ctrl+K lists a line only while one is selected, and acts on the copy taken when it opened', () => {
    const { ctx, ran } = standIn();
    const { sources } = everyModule({}, ctx);
    const { unmount } = mount(TODAY, sampleDay(TODAY));
    try {
      selectItem(null);
      expect(itemActionsFor(sources, selectedItem(), closed)).toEqual([]);
      selectItem({ kind: 'line', item: { date: TODAY, id: 'v1tam1' } });
      const copy = selectedItem(); // Search copies it when it opens…
      selectItem(null); // …and a click inside Search lets go of the selection
      const entries = itemActionsFor(sources, copy, closed);
      expect(entries[0].label).toBe('Done');
      entries[0].run();
      expect(ran).toContainEqual(['entry.done', { date: TODAY, id: 'v1tam1' }]);
    } finally {
      unmount();
    }
  });

  it('Move to…, Tag… and Edit open on the copy that was right-clicked when the line is on screen twice (review of PR #36)', () => {
    const { sources } = everyModule();
    const { unmount } = mount(TODAY, sampleDay(TODAY));
    const sheet = {}, panel = {};
    try {
      const move = itemActionsFor(sources, { kind: 'line', item: { date: TODAY, id: 'v1tam1', row: panel } }, closed).find((e) => e.id === 'line-move')!;
      move.run();
      expect(rowAsk.for({ date: TODAY, id: 'v1tam1' }, sheet)).toBeNull();
      expect(rowAsk.for({ date: TODAY, id: 'v1tam1' }, panel)).toBe('move');
    } finally {
      rowAsk.done();
      unmount();
    }
  });

  it('a line that is not on screen offers nothing; a right-click with nothing pointed at offers nothing', () => {
    const { sources } = everyModule();
    expect(itemActionsFor(sources, { kind: 'line', item: { date: TODAY, id: 'v1tam1' } }, closed)).toEqual([]);
    expect(itemActionsFor(sources, null, closed)).toEqual([]);
  });
});
