// The guards (foundation G1, B1.1–B1.3): tests that stop the code getting worse while the foundation's work goes on.
// Each holds today's exceptions in a list that only shrinks: a new exception fails, and so does a listed one that's gone
// (take it off the list, so it can't come back unnoticed). Never add to a list; fix the code instead.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';

const src = join(import.meta.dirname, '../src');
function filesIn(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? filesIn(path) : /\.(ts|svelte)$/.test(name) ? [path] : [];
  });
}
// Paths relative to src/, with forward slashes on every OS (13 Dec: a test failed on Windows over backslashes).
const rel = (path: string) => relative(src, path).replaceAll('\\', '/');
const all = filesIn(src).map((path) => ({ path, name: rel(path), text: readFileSync(path, 'utf8') }));
// Every way a file can reach another: `import … from`, `export … from`, `import './x'` and `import('./x')`, either quote.
const importsOf = (file: { path: string; text: string }) =>
  [...file.text.matchAll(/(?:\bfrom\s*|\bimport\s*\(?\s*)(['"])(\.[^'"]+)\1/g)].map((m) => rel(join(file.path, '..', m[2])));

// B1.1 · the layers, lowest first. A file may import its own layer and the ones below it, never above.
const LAYERS: [string, (name: string) => boolean][] = [
  ['parts', (n) => n.startsWith('ui/') || n.startsWith('kit/')],
  ['services', (n) => n.startsWith('core/') || n.startsWith('platform/') || n.startsWith('state/')],
  ['shell', (n) => n.startsWith('features/') || n === 'App.svelte' || n.startsWith('boot') || n === 'main.ts'],
  ['modules', (n) => n.startsWith('modules/') || n === 'modules'],
];
const layerOf = (name: string) => LAYERS.findIndex(([, is]) => is(name));

// Today's imports that go up a layer: shared parts (ui/, kit/) that read services. They move as G2–G6 give
// the parts what they need from below. Only shrinks.
const UPWARD_TODAY = [
  'kit/CaptureBox.svelte → core/dates',
  'kit/CaptureBox.svelte → core/format/draft',
  'kit/CaptureBox.svelte → core/model',
  'kit/DateDiamonds.svelte → core/dates',
  'kit/WhenPicker.svelte → core/dates',
  'ui/CloseButton.svelte → core/modules',
  'ui/LevelBar.svelte → core/modules',
  'ui/ListRow.svelte → core/dates',
  'ui/Problem.svelte → platform/native',
  'ui/Tag.svelte → state/settings.svelte',
  'ui/Toast.svelte → state/ui.svelte',
  'ui/Tooltips.svelte → state/ui.svelte',
  'ui/cardPress.ts → core/rules/sheets',
  'ui/tagList.ts → core/model',
  'ui/tagList.ts → state/settings.svelte',
  'ui/theme.svelte.ts → core/rules/theme',
];

// B1.2 · how many times each file outside modules/ writes a module's name ('journal', 'calendar', 'focus'), in quotes.
// Some are other words spelled the same (the focus mark, a month's focus field); they still count, so the list stays
// honest until roles (G2) and actions (G3) take the rest away. 62 in 25 files on 17 Dec (R13 G5 counted ~44 real
// ones by line). Only shrinks. G6 (19 Dec): boot's 4 went (3 now ask roles); the one look-alike moved with its
// code to features/shell/context (36 → 33).
const MODULE_NAMES_TODAY: Record<string, number> = {
  'App.svelte': 1,
  'core/activity.ts': 3,
  'core/commands/entry.ts': 2,
  'core/dates/spine.ts': 3, // the date spine, moved into the dates front door with G7
  'core/format/day.ts': 2,
  'core/format/entry.ts': 2,
  'core/model.ts': 1,
  'core/modules.ts': 1,
  'core/rules/surfaces.ts': 1,
  'core/rules/usage.ts': 3,
  'features/book/Book.svelte': 1,
  'features/home/Home.svelte': 2,
  'features/home/Peek.svelte': 1,
  'features/home/Welcome.svelte': 1,
  'features/shell/context.svelte.ts': 1, // the month's focus field (getMeta), moved from boot with G6 (spec 2026-12-19)
  'platform/sample.ts': 3,
  'state/focus.svelte.ts': 3,
  'state/ui.svelte.ts': 1,
  'ui/Mark.svelte': 1,
};

// C1.3 · a module never quotes another module's id (G2, spec 2026-12-17-roles): it asks for a role instead.
// What's left on 17 Dec is the same words used for other things: the focus mark, the "focus" action kind, the
// calendar icon, the window's focus event. Counted per file. Only shrinks.
const CROSS_NAMES_TODAY: Record<string, number> = {
  'modules/calendar/ActivityLog.svelte': 1,
  'modules/calendar/full/ActivityFull.svelte': 2,
  'modules/calendar/home/CalendarPeek.svelte': 2,
  'modules/calendar/items.ts': 1,
  'modules/calendar/outside/feeds.svelte.ts': 1,
  'modules/journal/CloseWeekBook.svelte': 3,
  'modules/journal/DayPanel.svelte': 1,
  'modules/journal/MonthStartBook.svelte': 6,
  'modules/journal/book/TimelineFull.svelte': 1,
  'modules/journal/commands/focus.ts': 3,
  'modules/journal/commands/month.ts': 3,
  'modules/journal/home/JournalPeek.svelte': 1,
  'modules/journal/home/JournalSettings.svelte': 2,
  'modules/journal/module.ts': 1,
  'modules/journal/parts/JournalRow.svelte': 7,
  'modules/journal/parts/Row.svelte': 1,
  'modules/journal/parts/ThisMonth.svelte': 2,
  'modules/journal/parts/focused.ts': 1,
  'modules/journal/search.ts': 2,
  'modules/journal/widgets/ComingWidget.svelte': 1,
  'modules/journal/widgets/MonthWidget.svelte': 1,
};
const MODULE_IDS = ['journal', 'calendar', 'focus'];

// B1.3 · a module enters the core only by its front doors: a file directly in core/ (core/modules, core/dates…) or a
// core/<service>/index.ts. G6 (19 Dec) gave core/format, core/commands and core/rules their doors and the list
// emptied; it stays empty.
const CORE_INSIDES_TODAY: string[] = [];

// B2.7 · dates come from one service (G7, 19 Dec): what today is, where the week starts and how a date is
// written live in core/dates. These look-alikes elsewhere fail. Only shrinks: the outside calendars' time-zone
// arithmetic (not a date on screen) and the browser preview's sample data.
const DATE_WORK_TODAY = ['modules/calendar/outside/zones.ts', 'platform/sample.ts'];
const DATE_WORK = /toLocale(Date|Time)?String\(|Intl\.DateTimeFormat|getDay\(\) \+ 6|toISOString\(\)\.(slice\(0, 10\)|split\('T'\))/;

// One message per difference: what's new (fix the code) and what's gone (take it off the list).
function againstToday(found: string[], today: string[], what: string) {
  const now = [...new Set(found)].sort();
  const added = now.filter((x) => !today.includes(x)).map((x) => `new ${what} (fix the code, don't list it): ${x}`);
  const gone = today.filter((x) => !now.includes(x)).map((x) => `fixed, take it off the list: ${x}`);
  return [...added, ...gone];
}

describe('the guards (foundation B1)', () => {
  it('B1.1 · each layer imports only its own layer and the ones below', () => {
    const upward: string[] = [];
    for (const file of all) {
      const from = layerOf(file.name);
      for (const target of importsOf(file)) {
        const to = layerOf(target);
        // The module list (modules/index.ts) is how the shell loads modules: the one place that knows them (B1.4).
        const moduleList = target === 'modules' || target === 'modules/index';
        if (from >= 0 && to > from && !(moduleList && LAYERS[from][0] === 'shell')) upward.push(`${file.name} → ${target}`);
      }
    }
    expect(againstToday(upward, UPWARD_TODAY, 'upward import')).toEqual([]);
  });

  it('every file under src/ belongs to a layer', () => {
    expect(all.filter((f) => layerOf(f.name) < 0).map((f) => f.name)).toEqual([]);
  });

  it('B1.2 · nothing outside modules/ names a module (today\'s count per file only shrinks)', () => {
    const problems: string[] = [];
    for (const file of all.filter((f) => !f.name.startsWith('modules/'))) {
      const count = (file.text.match(/['"`](journal|calendar|focus)['"`]/g) || []).length;
      const today = MODULE_NAMES_TODAY[file.name] ?? 0;
      if (count > today) problems.push(`${file.name}: names a module ${count} times, the list allows ${today} (ask for a role instead, B3)`);
      if (count < today) problems.push(`${file.name}: down to ${count} from ${today}, lower the list`);
    }
    for (const name of Object.keys(MODULE_NAMES_TODAY)) if (!all.some((f) => f.name === name)) problems.push(`${name} is gone, take it off the list`);
    expect(problems).toEqual([]);
  });

  it('B3 · modules help each other only through roles: no offers board, no asking a module for something', () => {
    expect(all.some((f) => f.name === 'core/connections.ts')).toBe(false);
    expect(all.filter((f) => /\b(ask|offer)\(\s*['"]/.test(f.text)).map((f) => f.name)).toEqual([]);
  });

  it('B4.3 · right-click items come from the one action list: no offerMenu or takeMenu left (G3)', () => {
    expect(all.filter((f) => /\b(offerMenu|takeMenu)\b/.test(f.text)).map((f) => f.name)).toEqual([]);
  });

  it("C1.3 · a module never quotes another module's id (today's count per file only shrinks)", () => {
    const problems: string[] = [];
    for (const file of all.filter((f) => f.name.startsWith('modules/') && f.name.split('/').length > 2)) {
      const own = file.name.split('/')[1];
      const others = MODULE_IDS.filter((m) => m !== own).join('|');
      const count = (file.text.match(new RegExp(`['"\`](${others})['"\`]`, 'g')) || []).length;
      const today = CROSS_NAMES_TODAY[file.name] ?? 0;
      if (count > today) problems.push(`${file.name}: names another module ${count} times, the list allows ${today} (ask for a role instead, B3)`);
      if (count < today) problems.push(`${file.name}: down to ${count} from ${today}, lower the list`);
    }
    for (const name of Object.keys(CROSS_NAMES_TODAY)) if (!all.some((f) => f.name === name)) problems.push(`${name} is gone, take it off the list`);
    expect(problems).toEqual([]);
  });

  it('B1.3 · modules enter the core only by its front doors', () => {
    const insides = all
      .filter((f) => f.name.startsWith('modules/'))
      .flatMap((f) => importsOf(f))
      .filter((t) => t.startsWith('core/') && t.split('/').length > 2 && !/^core\/[^/]+\/index$/.test(t));
    expect(againstToday(insides, CORE_INSIDES_TODAY, 'import of a core inside')).toEqual([]);
  });
  it('B2.7 · dates are worked out only in core/dates', () => {
    const found = all.filter((f) => !f.name.startsWith('core/dates/') && DATE_WORK.test(f.text)).map((f) => f.name);
    expect(againstToday(found, DATE_WORK_TODAY, 'date worked out outside core/dates')).toEqual([]);
  });
});
