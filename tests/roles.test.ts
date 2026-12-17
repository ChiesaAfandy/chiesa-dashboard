// Roles (foundation B3, spec 2026-12-17-roles): modules help each other through job titles, never names.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { createRegistry } from '../src/core/commands/registry';
import { defineModule, loadModules, type DateItem, type NextUp, type PageContext } from '../src/core/modules';
import { CONTRACT, ROLES, createRoleBoard, withOutside, type Fill, type RoleModule, type RoleName } from '../src/core/roles';
import { queryOf, type SearchHit } from '../src/core/search';
import { memoryStorage } from '../src/platform/storage.memory';

const mod = (id: string, fills: Fill[], colour = `--${id}`): RoleModule => ({ id, name: id[0].toUpperCase() + id.slice(1), colour, fills });
const board = (modules: RoleModule[], choices: Record<string, string> = {}) => createRoleBoard(() => modules, () => choices);
const ctx = {} as PageContext;
const next = (rank: number, text: string, extra: Partial<NextUp> = {}): NextUp => ({ rank, kind: 'event', text, open: () => {}, ...extra });
const hit = (text: string, order = 0): SearchHit => ({ group: 'Day', order, place: '2026-12-17', entry: { mark: 'task', state: 'open', text, indent: 0 } });

describe('roles (B3)', () => {
  it('every role is declared once as one at a time or many at once, with a name', () => {
    for (const [role, info] of Object.entries(ROLES)) {
      expect(['one', 'many']).toContain(info.kind);
      expect(info.name, role).toBeTruthy();
    }
  });

  it('nobody filling a role gives nothing, and asking still works (B3.3)', async () => {
    const b = board([]);
    for (const role of ['calendar-view', 'day-page', 'timer'] as const) expect(b.role(role)).toBeUndefined();
    expect(await b.roles('things-on-date')('2026-12-01', '2026-12-31')).toEqual([]);
    expect(b.roles('todays-tasks').top()).toEqual([]);
    expect(b.roles('todays-tasks').all()).toEqual([]);
    expect(await b.roles('days-closed')('2026-12-01', '2026-12-31')).toEqual([]);
    expect(b.roles('whats-next')(ctx)).toEqual([]);
    expect(await b.roles('search-results').find(queryOf('vit', '2026-12-17'))).toEqual([]);
    expect(b.roles('search-results').open(hit('x'), false)).toBe(false);
    expect(b.roles('capture-into')('buy milk', { today: '2026-12-17' })).toBeNull();
    expect(b.roles('what-links-here')).toBeUndefined();
  });

  it('one at a time: the first module fills it by default; "Used for…" switches it and never touches data (B3.2)', () => {
    const storage = memoryStorage();
    const opened: string[] = [];
    const timer = (who: string) => ({ show: () => opened.push(who), toggle: () => {}, get open() { return who === 'focus'; } });
    const modules = [mod('focus', [{ role: 'timer', impl: timer('focus') }]), mod('focus2', [{ role: 'timer', impl: timer('focus2') }])];
    const choices: Record<string, string> = {};
    const b = createRoleBoard(() => modules, () => choices);
    expect(b.role('timer')?.module).toBe('focus');
    expect(b.role('timer')?.open).toBe(true); // its own getters stay live
    expect(b.fillers('timer').map((f) => f.module)).toEqual(['focus', 'focus2']);
    choices.timer = 'focus2';
    b.role('timer')?.show();
    expect(opened).toEqual(['focus2']);
    expect(b.role('timer')?.name).toBe('Focus2');
    expect(storage.files.size).toBe(0);
    // A saved choice naming a module that's off or gone: the default fills it.
    choices.timer = 'gone';
    expect(b.role('timer')?.module).toBe('focus');
  });

  it('many at once: each item carries its module, name and colour; one rule per role combines them', async () => {
    const day = (module: string): DateItem => ({ date: '2026-12-17', title: `from ${module}`, kind: 'event', module });
    const b = board([
      mod('journal', [
        { role: 'things-on-date', impl: async () => [day('journal')] },
        { role: 'whats-next', impl: () => next(30, 'Top 3 task') },
        { role: 'days-closed', impl: async () => ['2026-12-02', '2026-12-01'] },
        { role: 'todays-tasks', impl: { top: () => [{ date: '2026-12-17', id: 'a', text: 'Write' }], all: () => [{ date: '2026-12-17', id: 'a', text: 'Write' }], noteUnder: async () => {}, editNote: async () => {} } },
        { role: 'capture-into', impl: (text: string) => (text.startsWith('/x') ? null : { body: text, where: "Today's log", name: 'entry.add', params: {} }) },
      ]),
      mod('calendar', [
        { role: 'things-on-date', impl: async () => [day('calendar')] },
        { role: 'whats-next', impl: () => next(10, 'Design review', { outside: true }) },
        { role: 'days-closed', impl: async () => ['2026-12-02', '2026-12-03'] },
        { role: 'capture-into', impl: () => ({ body: 'x', where: 'Calendar', name: 'other', params: {} }) },
      ]),
    ]);
    const items = await b.roles('things-on-date')('2026-12-01', '2026-12-31');
    expect(items.map((i) => i.from)).toEqual([{ module: 'journal', name: 'Journal', colour: '--journal' }, { module: 'calendar', name: 'Calendar', colour: '--calendar' }]);
    expect(b.roles('whats-next')(ctx).map((n) => [n.rank, n.from?.module])).toEqual([[10, 'calendar'], [30, 'journal']]); // lowest rank first
    expect(await b.roles('days-closed')('2026-12-01', '2026-12-31')).toEqual(['2026-12-01', '2026-12-02', '2026-12-03']); // union, by date
    expect(b.roles('todays-tasks').top()).toEqual([{ date: '2026-12-17', id: 'a', text: 'Write', module: 'journal' }]); // the task knows its module
    expect(b.roles('capture-into')('buy milk', { today: '2026-12-17' })?.where).toBe("Today's log"); // first in module order wins
    expect(b.roles('capture-into')('/x buy milk', { today: '2026-12-17' })?.where).toBe('Calendar');
  });

  it("search results: in Search's order, and each hit opens through the module that found it", async () => {
    const opened: string[] = [];
    const b = board([
      mod('journal', [{ role: 'search-results', impl: { find: async () => [hit('vitamins older', 1)], open: (h: SearchHit) => opened.push(`journal:${h.entry.text}`) } }]),
      mod('calendar', [{ role: 'search-results', impl: { find: async () => [hit('vitamins day', 0)] } }]),
    ]);
    const hits = await b.roles('search-results').find(queryOf('vit', '2026-12-17'));
    expect(hits.map((h) => [h.entry.text, h.from?.module])).toEqual([['vitamins day', 'calendar'], ['vitamins older', 'journal']]);
    expect(b.roles('search-results').open(hits[1], false)).toBe(true);
    expect(b.roles('search-results').open(hits[0], false)).toBe(false); // the Calendar's hits open through their own `open`
    expect(opened).toEqual(['journal:vitamins older']);
  });

  it('outside things stay outside unless the asker asks (B3.5)', () => {
    const items = [{ title: 'mine' }, { title: 'work', outside: { id: 'w' } }];
    expect(withOutside(items).map((i) => i.title)).toEqual(['mine']);
    expect(withOutside(items, true)).toHaveLength(2);
  });

  it('asking a one-at-a-time role for many (or the reverse) is a mistake the types catch, and the board refuses', () => {
    // @ts-expect-error the timer is one at a time
    expect(() => board([]).roles('timer')).toThrow();
  });
});

describe('the contract (B3.4)', () => {
  const registry = () => createRegistry({ files: memoryStorage(), now: () => new Date(), today: () => '2026-12-17', changed: () => {} });

  it('a module written for a newer contract is not loaded, and the core hears of it; older and equal load', () => {
    const refused: string[] = [];
    const def = (id: string, contract: number) => defineModule({ id, name: id, icon: 'x', folder: id, contract, setup: (api) => api.roles.fill('days-closed', async () => []) });
    const loaded = loadModules([def('old', CONTRACT - 1), def('same', CONTRACT), def('newer', CONTRACT + 1)], {}, { storage: memoryStorage(), registry: registry(), refused: (d) => refused.push(d.id) });
    expect(loaded.map((m) => m.def.id)).toEqual(['old', 'same']);
    expect(loaded[1].fills).toEqual([{ role: 'days-closed', impl: expect.any(Function) }]);
    expect(refused).toEqual(['newer']);
  });

  it('G3 (decision 0020): the contract is 2, a module written for 3 is not loaded, and the temporary role is gone', () => {
    expect(CONTRACT).toBe(2);
    const def = (id: string, contract: number) => defineModule({ id, name: id, icon: 'x', folder: id, contract, setup: () => {} });
    expect(loadModules([def('two', 2), def('three', 3)], {}, { storage: memoryStorage(), registry: registry() }).map((m) => m.def.id)).toEqual(['two']);
    expect(Object.keys(ROLES)).not.toContain('outside-calendars');
    expect(Object.values(ROLES).some((info) => 'temporary' in info)).toBe(false);
  });

  const src = join(import.meta.dirname, '../src');

  it('a refused module is written in the action log at start (boot hands loadModules the refusal)', () => {
    const boot = readFileSync(join(src, 'boot.svelte.ts'), 'utf8');
    expect(boot).toMatch(/refused: \(def\) => \{[^}]*loaded\.refused\.push\(def\.id\);\s*pageCtx\.log\('module\.refused'/);
  });
  const moduleFiles = readdirSync(join(src, 'modules'), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => readFileSync(join(src, 'modules', d.name, 'module.ts'), 'utf8'));

  it('every built-in module and the core Tools entry are written for this contract', () => {
    for (const text of moduleFiles) expect(text).toMatch(/contract: CONTRACT,/);
    expect(readFileSync(join(src, 'features/tools/tools.ts'), 'utf8')).toMatch(/contract: CONTRACT/);
  });

  it('every role in the list is filled by a built-in module, or marked reserved', () => {
    const filled = new Set(moduleFiles.flatMap((t) => [...t.matchAll(/roles\.fill\('([^']+)'/g)].map((m) => m[1])));
    for (const [role, info] of Object.entries(ROLES) as [RoleName, (typeof ROLES)[RoleName]][]) {
      if ('reserved' in info && info.reserved) expect(filled.has(role), `${role} is reserved`).toBe(false);
      else expect(filled.has(role), `${role} has no filler`).toBe(true);
    }
  });
});
