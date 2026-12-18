import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { createRegistry } from '../src/core/commands/registry';
import { defineModule, loadModules } from '../src/core/modules';
import { createRoleBoard } from '../src/core/roles';
import { memoryStorage } from '../src/platform/storage.memory';
import type { DateItem, PageContext } from '../src/core/modules';
import { dayPath, newDayText } from '../src/core/format/day';
import { MODULES } from '../src/modules';
import { writeActivity } from '../src/modules/calendar/files';
import { calendarNext } from '../src/modules/calendar/next.svelte';
import { dayStartMinutes, load, outside, setDayStart } from '../src/modules/calendar/outside/feeds.svelte';
import { native } from '../src/modules/calendar/outside/native';
import { focusUi } from '../src/modules/focus/state.svelte';
import { closeSide } from '../src/modules/journal/closeSide.svelte';
import { currentEvening } from '../src/modules/journal/evening.svelte';
import { monthSide } from '../src/modules/journal/monthSide.svelte';
import { selection } from '../src/modules/journal/parts/selected.svelte';
import { weekSide } from '../src/modules/journal/weekSide.svelte';

const root = join(import.meta.dirname, '../src/modules');
function filesIn(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    // Forward slashes on every OS: the checks below match '/src/…' (13 Dec: this test failed on Windows, found by CI).
    return statSync(path).isDirectory() ? filesIn(path) : [path.replaceAll('\\', '/')];
  });
}

describe('modules stay detachable', () => {
  it('a module imports only core, ui, the shared kit and itself', () => {
    const problems: string[] = [];
    for (const moduleId of readdirSync(root).filter((n) => statSync(join(root, n)).isDirectory())) {
      for (const file of filesIn(join(root, moduleId))) {
        const imports = [...readFileSync(file, 'utf8').matchAll(/from\s+'(\.[^']+)'/g)].map((m) => m[1]);
        for (const path of imports) {
          const target = join(file, '..', path).replaceAll('\\', '/');
          const inSrc = target.split('/src/')[1] ?? '';
          const allowed =
            inSrc.startsWith(`modules/${moduleId}/`) ||
            inSrc.startsWith('core/') ||
            inSrc.startsWith('ui/') ||
            inSrc.startsWith('kit/');
          if (!allowed) problems.push(`${file} imports ${path}`);
        }
      }
    }
    expect(problems).toEqual([]);
  });

  it('nothing outside modules/ imports a module (only the module list in modules/index.ts)', () => {
    const src = join(import.meta.dirname, '../src');
    const problems: string[] = [];
    for (const file of filesIn(src).filter((f) => !f.includes('/src/modules/') && /\.(ts|svelte)$/.test(f))) {
      const imports = [...readFileSync(file, 'utf8').matchAll(/from\s+'(\.[^']+)'/g)].map((m) => m[1]);
      for (const path of imports) {
        const target = join(file, '..', path).replaceAll('\\', '/');
        const inSrc = target.split('/src/')[1] ?? '';
        if (inSrc.startsWith('modules/') && inSrc !== 'modules') problems.push(`${file.split('/src/')[1]} imports ${path}`);
      }
    }
    expect(problems).toEqual([]);
  });

  it('a module can only reach its own folder, and off means not loaded', async () => {
    const storage = memoryStorage();
    const registry = createRegistry({ files: storage, now: () => new Date(), today: () => '2026-11-17', changed: () => {} });
    let escaped = false;
    const finance = defineModule({
      id: 'finance', name: 'Finance', icon: 'wallet', folder: 'Finance', contract: 1,
      setup(api) {
        api.pages.add({ id: 'month', name: 'This month', icon: 'calendar' });
        void api.files.write('2026-11.md', 'hello');
        try {
          void api.files.read('../Days/secret.md');
        } catch {
          escaped = true; // leaving the folder is refused
        }
      },
    });
    const loaded = loadModules([finance], {}, { storage, registry });
    await Promise.resolve();
    expect(loaded[0].pages).toHaveLength(1);
    expect(storage.files.get('Finance/2026-11.md')).toBe('hello');
    expect(escaped).toBe(true);
    expect(loadModules([finance], { finance: false }, { storage, registry })).toEqual([]);
  });

  it('switched off, everything it filled is gone and the askers still work (B3.3, C1.4)', async () => {
    const storage = memoryStorage();
    const registry = createRegistry({ files: storage, now: () => new Date(), today: () => '2026-11-17', changed: () => {} });
    const giver = defineModule({ id: 'giver', name: 'Giver', icon: 'x', folder: 'Giver', contract: 1, setup(api) {
      api.roles.fill('timer', { show: () => {}, toggle: () => {}, open: false });
      api.roles.fill('days-closed', async () => ['2026-11-16']);
    } });
    for (const on of [true, false]) {
      const loaded = loadModules([giver], { giver: on }, { storage, registry });
      const board = createRoleBoard(() => loaded.map((m) => ({ id: m.def.id, name: m.def.name, colour: '', fills: m.fills })), () => undefined);
      expect(!!board.role('timer')).toBe(on);
      expect(await board.roles('days-closed')('2026-11-01', '2026-11-30')).toEqual(on ? ['2026-11-16'] : []);
    }
  });
});

// C1.4 · switched off and on again, a module starts clean. Each module resets its own file-level state
// first thing in setup (modules/<id>/reset.ts); the checks set modules up many times in one run
// (actions-setup.ts), and the coming Focus rebuild swaps Focus while the app runs.
describe('switched off and on, a module starts clean (C1.4)', () => {
  const today = '2026-11-20';
  /** A page context with just what the setups and the evening job read. */
  function context(between: () => Promise<DateItem[]> = async () => []) {
    const known: Record<string, unknown> = {
      today, now: new Date(`${today}T14:20:00`), version: 1,
      clock: { dayStartsAt: '04:00', closeFrom: '21:00', lateAfter: '23:00' },
      prefs: { shared: { reminders: { closeDay: false } } },
      view: { lanes: { left: { quick: null, panel: null }, right: { quick: null, panel: null } }, book: null },
      day: () => null, between, role: () => undefined, roles: () => () => [],
    };
    return new Proxy(known, { get: (t, k: string) => (k in t ? t[k] : () => undefined) }) as unknown as PageContext;
  }
  function setUp(on: boolean, ctx: PageContext) {
    const storage = memoryStorage();
    const registry = createRegistry({ files: storage, now: () => new Date(), today: () => today, changed: () => {} });
    return { storage, loaded: loadModules(MODULES, { journal: on, calendar: on, focus: on }, { storage, registry, ctx }) };
  }

  it('the Journal: no summaries, no evening findings, no line picked', async () => {
    const ctx = context();
    const first = setUp(true, ctx);
    // Make it dirty the way the app does: an open day yesterday, a picked line, the side summaries.
    await first.storage.write(dayPath('2026-11-19'), `${newDayText('2026-11-19')}\n- a sample line\n`);
    await Promise.all(first.loaded.find((m) => m.def.id === 'journal')!.background.map((job) => job(ctx)));
    expect(currentEvening(ctx).kind).toBe('yesterday');
    selection.pick('sample-line');
    closeSide.summary = {} as never;
    monthSide.summary = {} as never;
    weekSide.summary = {} as never;

    setUp(false, ctx); // off: not set up, so nothing is reset
    expect(selection.id).toBe('sample-line');
    setUp(true, ctx); // on again
    expect(currentEvening(ctx).kind).not.toBe('yesterday');
    expect(selection.id).toBeNull();
    expect([closeSide.summary, monthSide.summary, weekSide.summary]).toEqual([null, null, null]);
  });

  it('a job from before the reset finishes late: its answer is thrown away (the Journal, the Calendar)', async () => {
    // The Journal's evening job: started, then the module is set up again before it has read the files.
    const ctx = context();
    const first = setUp(true, ctx);
    await first.storage.write(dayPath('2026-11-19'), `${newDayText('2026-11-19')}\n- a sample line\n`);
    const late = Promise.all(first.loaded.find((m) => m.def.id === 'journal')!.background.map((job) => job(ctx)));
    setUp(true, ctx);
    await late;
    expect(currentEvening(ctx).kind).not.toBe('yesterday');

    // The Calendar's next-up: the old ask answers after the new one, with a thing tomorrow.
    let answerOld: (items: DateItem[]) => void = () => {};
    let asks = 0;
    const calendarCtx = context(() => (++asks === 1 ? new Promise<DateItem[]>((resolve) => (answerOld = resolve)) : Promise.resolve([])));
    setUp(true, calendarCtx);
    calendarNext(calendarCtx);
    setUp(true, calendarCtx);
    calendarNext(calendarCtx); // the same day and version, so the same key as the old ask
    await Promise.resolve();
    answerOld([{ date: '2026-11-21', title: 'Old answer', kind: 'event', module: 'calendar' } as DateItem]);
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(asks).toBe(2);
    expect(calendarNext(calendarCtx)).toBeNull();
  });

  it('Focus: the card starts closed', () => {
    setUp(true, context());
    focusUi.open = true;
    setUp(false, context());
    expect(focusUi.open).toBe(true);
    setUp(true, context());
    expect(focusUi.open).toBe(false);
  });

  it('the Calendar: its folder, its next-up answer, its day start and the outside calendars start again', async () => {
    let asks = 0;
    const ctx = context(async () => { asks++; return []; });
    const first = setUp(true, ctx);
    await load();
    // Dirty: the browser's stand-in list saved empty, a feed changed in memory, a day start, a remembered answer.
    await native.save(JSON.stringify({ calendars: [] }));
    outside.feeds = [{ id: 'gone', name: 'Gone', colour: '#000', home: 'always', hidden: true }];
    outside.copies = { gone: { text: 'x' } };
    outside.journalHidden = true;
    setDayStart(() => 999);
    calendarNext(ctx);
    expect(asks).toBe(1);

    setUp(false, ctx);
    expect(outside.feeds.map((f) => f.id)).toEqual(['gone']);
    const second = setUp(true, ctx);
    // Straight after setup: emptied, then read again from "disk" (the sample calendars in a browser).
    expect(outside.loaded).toBe(false);
    expect(outside.feeds).toEqual([]);
    await load();
    expect(outside.feeds.map((f) => f.id)).toEqual(['work-sample', 'holidays-sample']);
    expect(outside.copies.gone).toBeUndefined();
    expect(outside.journalHidden).toBe(false);
    expect(dayStartMinutes()).toBe(240); // from the day clock again (04:00)
    calendarNext(ctx);
    expect(asks).toBe(2); // the last answer was forgotten, so it asks again
    await writeActivity('2026-11', '# Activity');
    expect(second.storage.files.get('Calendar/Activity/2026-11.md')).toBe('# Activity');
    expect(first.storage.files.has('Calendar/Activity/2026-11.md')).toBe(false);
  });
});
