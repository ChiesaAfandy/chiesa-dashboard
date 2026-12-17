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
const importsOf = (file: { path: string; text: string }) =>
  [...file.text.matchAll(/from\s+'(\.[^']+)'/g)].map((m) => rel(join(file.path, '..', m[1])));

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
  'kit/CaptureBox.svelte → core/format/draft',
  'kit/CaptureBox.svelte → core/model',
  'kit/CaptureBox.svelte → core/rules/showtime.svelte',
  'kit/DateDiamonds.svelte → core/rules/time',
  'kit/WhenPicker.svelte → core/rules/showtime.svelte',
  'kit/WhenPicker.svelte → core/rules/time',
  'ui/CloseButton.svelte → core/modules',
  'ui/LevelBar.svelte → core/modules',
  'ui/ListRow.svelte → core/rules/showtime.svelte',
  'ui/Problem.svelte → platform/native',
  'ui/Tag.svelte → state/settings.svelte',
  'ui/Toast.svelte → state/ui.svelte',
  'ui/Tooltips.svelte → state/ui.svelte',
  'ui/cardPress.ts → core/rules/sheets',
  'ui/tagList.ts → core/model',
  'ui/tagList.ts → state/settings.svelte',
  'ui/theme.svelte.ts → core/rules/theme',
];

// B1.2 · lines outside modules/ that write a module's name ('journal', 'calendar', 'focus'), per file. Some are
// other words spelled the same (the focus mark, a month's focus field); they still count, so the list stays honest
// until roles (G2) and actions (G3) take the rest away. R13 G5 counted ~44 real ones in 52. Only shrinks.
const MODULE_NAMES_TODAY: Record<string, number> = {
  'App.svelte': 1,
  'boot.svelte.ts': 8,
  'core/activity.ts': 3,
  'core/commands/entry.ts': 1,
  'core/dates.ts': 3,
  'core/format/day.ts': 2,
  'core/format/entry.ts': 2,
  'core/model.ts': 1,
  'core/modules.ts': 1,
  'core/rules/surfaces.ts': 1,
  'core/rules/usage.ts': 3,
  'features/book/Book.svelte': 1,
  'features/home/Clock.svelte': 2,
  'features/home/Home.svelte': 3,
  'features/home/NextChip.svelte': 4,
  'features/home/Peek.svelte': 1,
  'features/home/ReminderCard.svelte': 2,
  'features/home/Welcome.svelte': 1,
  'features/shell/commands.svelte.ts': 2,
  'features/tools/SearchPanel.svelte': 1,
  'features/tools/SettingsPanel.svelte': 3,
  'platform/sample.ts': 2,
  'state/focus.svelte.ts': 2,
  'state/ui.svelte.ts': 1,
  'ui/Mark.svelte': 1,
};

// B1.3 · a module enters the core only by its front doors: a file directly in core/ (core/modules, core/dates…) or a
// core/<service>/index.ts. These are the insides modules reach today; G6 splits the core into services with front
// doors, and each entry goes when its module imports the door instead. Only shrinks.
const CORE_INSIDES_TODAY = [
  'core/commands/move',
  'core/commands/registry',
  'core/commands/track',
  'core/format/dates',
  'core/format/day',
  'core/format/doc',
  'core/format/draft',
  'core/format/ids',
  'core/format/onMonth',
  'core/rules/copies',
  'core/rules/focus',
  'core/rules/overlap',
  'core/rules/ranks',
  'core/rules/reminders',
  'core/rules/sheets',
  'core/rules/showtime.svelte',
  'core/rules/time',
];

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
      const count = file.text.split('\n').filter((line) => /['"`](journal|calendar|focus)['"`]/.test(line)).length;
      const today = MODULE_NAMES_TODAY[file.name] ?? 0;
      if (count > today) problems.push(`${file.name}: ${count} lines name a module, the list allows ${today} (ask for a role instead, B3)`);
      if (count < today) problems.push(`${file.name}: down to ${count} from ${today}, lower the list`);
    }
    for (const name of Object.keys(MODULE_NAMES_TODAY)) if (!all.some((f) => f.name === name)) problems.push(`${name} is gone, take it off the list`);
    expect(problems).toEqual([]);
  });

  it('B1.3 · modules enter the core only by its front doors', () => {
    const insides = all
      .filter((f) => f.name.startsWith('modules/'))
      .flatMap((f) => importsOf(f))
      .filter((t) => t.startsWith('core/') && t.split('/').length > 2 && !t.endsWith('/index'));
    expect(againstToday(insides, CORE_INSIDES_TODAY, 'import of a core inside')).toEqual([]);
  });
});
