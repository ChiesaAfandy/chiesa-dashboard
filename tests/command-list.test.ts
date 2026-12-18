import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { isItemAction, ITEM_KINDS, keyProblems, matches, REFERENCE_KEYS, type ActionDef, type ActionSource, type Command } from '../src/core/commandList';
import { coreActions } from '../src/features/tools/tools';
import { everyModule, standIn } from './actions-setup';

const cmd = (name: string, extra: Partial<Command> = {}): Command => ({ id: name, name, icon: 'circle', group: 'On the dashboard', run: () => {}, ...extra });

/** The global keys registered in Rust, by their name there ("capture" → "Ctrl+Alt+."), read from src-tauri/src. */
function rustKeys(): Record<string, string> {
  const dir = 'src-tauri/src';
  const files = Object.fromEntries(readdirSync(dir).filter((f) => f.endsWith('.rs')).map((f) => [f.replace('.rs', ''), readFileSync(`${dir}/${f}`, 'utf8')]));
  const CODES: Record<string, string> = { Period: '.', Slash: '/' };
  const keyIn = (text: string, fn: string) => {
    const m = text.match(new RegExp(`fn ${fn}\\(\\) -> Shortcut \\{\\s*Shortcut::new\\(Some\\(([^)]*)\\), Code::(\\w+)\\)`));
    if (!m) return null;
    const mods = [/CONTROL/.test(m[1]) && 'Ctrl', /ALT/.test(m[1]) && 'Alt', /SHIFT/.test(m[1]) && 'Shift'].filter(Boolean);
    return [...mods, CODES[m[2]] ?? m[2].replace(/^Key/, '')].join('+');
  };
  const out: Record<string, string> = {};
  for (const [, name, file, fn] of files.lib.matchAll(/\("(\w+)", (?:(\w+)::)?(\w+)\(\)\)/g)) {
    const key = keyIn(file ? files[file] : files.lib, fn);
    if (key) out[name] = key;
  }
  return out;
}

/** Every action with every module set up, the core's first (as the app joins them). */
function everything(): ActionSource[] {
  const { ctx } = standIn();
  return [{ id: 'tools', name: 'Tools', actions: coreActions(ctx) }, ...everyModule({}, ctx).sources];
}
const reference = REFERENCE_KEYS.flatMap((g) => g.keys.map(([k]) => k));

describe('one action list (R5, foundation B4)', () => {
  it('finds a command by the start of its words, in any order', () => {
    expect(matches(cmd('Hide the dashboard', { words: 'show visibility' }), 'hid')).toBe(true);
    expect(matches(cmd('Hide the dashboard'), 'dash hi')).toBe(true);
    expect(matches(cmd('Settings', { words: 'theme dark' }), 'dark')).toBe(true);
    expect(matches(cmd('Settings'), 'w')).toBe(false); // not inside a word
    expect(matches(cmd('Journal · Month', { group: 'Pages' }), 'open month')).toBe(true);
  });

  it('reads the five global keys from Rust', () => {
    expect(rustKeys()).toEqual({ capture: 'Ctrl+Alt+.', report: 'Ctrl+Alt+/', hide: 'Ctrl+Alt+H', monitor: 'Ctrl+Alt+M', compact: 'Ctrl+Alt+C' });
  });

  it("B4.2 · no key clashes, with every module set up (and the core's actions)", () => {
    expect(keyProblems(everything(), reference, rustKeys())).toEqual([]);
  });

  describe('the key rules (spec 2026-12-18-actions, rule 8)', () => {
    const a = (id: string, keys: string, where: ActionDef['where'] = 'anywhere'): ActionDef =>
      (typeof where === 'object' ? { id, keys, where, name: id, icon: 'x', run: () => {} } : { id, keys, where, name: id, icon: 'x', run: () => {} }) as ActionDef;
    const src = (id: string, ...actions: ActionDef[]): ActionSource => ({ id, name: id, actions });
    const rust = { capture: 'Ctrl+Alt+.' };
    it('an anywhere key is unique app-wide', () => {
      expect(keyProblems([src('one', a('x', 'Ctrl+J')), src('two', a('y', 'ctrl + j'))], [], {})).toHaveLength(1);
    });
    it("an anywhere key isn't an open key, an item key or a reference key", () => {
      expect(keyProblems([src('one', a('x', 'B')), src('two', a('y', 'B', 'open'))], [], {})).toHaveLength(1);
      expect(keyProblems([src('one', a('x', 'B')), src('two', a('y', 'B', { on: 'line' }))], [], {})).toHaveLength(1);
      expect(keyProblems([src('one', a('x', 'Esc'))], ['Esc'], {})).toHaveLength(1);
    });
    it('an open key is unique within its module; two modules may share one', () => {
      expect(keyProblems([src('one', a('x', 'B', 'open'), a('y', 'B', 'open'))], [], {})).toHaveLength(1);
      expect(keyProblems([src('one', a('x', 'B', 'open')), src('two', a('y', 'B', 'open'))], [], {})).toEqual([]);
    });
    it('an item key is unique within its kind; the same key on two kinds is fine', () => {
      expect(keyProblems([src('one', a('x', 'Space', { on: 'line' })), src('two', a('y', 'Space', { on: 'line' }))], [], {})).toHaveLength(1);
      expect(keyProblems([src('one', a('x', 'Space', { on: 'line' })), src('two', a('y', 'Space', { on: 'outside-event' }))], [], {})).toEqual([]);
    });
    it('exception: Ctrl+K is Search on Home and the capture bar on the full page (a reference key)', () => {
      expect(keyProblems([src('tools', a('search', 'Ctrl+K'))], ['Ctrl+K'], {})).toEqual([]);
    });
    it("exception: a Rust key is its own action's; any other action using it is a clash", () => {
      expect(keyProblems([src('tools', a('capture', 'Ctrl+Alt+.'))], [], rust)).toEqual([]);
      expect(keyProblems([src('one', a('quick', 'Ctrl+Alt+.', 'open'))], [], rust)).toHaveLength(1);
    });
  });

  it('ids are unique across the app', () => {
    const ids = everything().flatMap((s) => s.actions.map((x) => x.id));
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
    for (const id of ['capture', 'close-day', 'line-done', 'calendars-refresh', 'outside-write', 'focus']) expect(ids).toContain(id); // every module set up
  });

  it('every item action names a declared kind, and one whose name changes with the item has a label', () => {
    for (const x of everything().flatMap((s) => s.actions).filter(isItemAction)) {
      expect(Object.keys(ITEM_KINDS), x.id).toContain(x.where.on);
      if (typeof x.name === 'function') expect(x.label, x.id).toBeTruthy();
    }
  });

  it("only the core's actions have a Help group; every core action has one", () => {
    for (const s of everything()) for (const x of s.actions) {
      if (isItemAction(x)) continue;
      if (s.id === 'tools') expect(x.group, x.id).toBeTruthy();
      else expect(x.group, x.id).toBeUndefined();
    }
  });

  it('every menu place is unique in the quick menu and within each kind; every first place is unique', () => {
    const all = everything().flatMap((s) => s.actions);
    const places = (list: ActionDef[], field: 'menu' | 'first') => list.map((x) => (x as Record<string, unknown>)[field]).filter((n) => n !== undefined);
    const unique = (list: unknown[]) => expect(new Set(list).size).toBe(list.length);
    unique(places(all.filter((x) => !isItemAction(x)), 'menu'));
    for (const kind of Object.keys(ITEM_KINDS)) unique(places(all.filter((x) => isItemAction(x) && x.where.on === kind), 'menu'));
    unique(places(all, 'first'));
  });

  it('the quick menu and Help are generated from the list (no hand-written key lists)', () => {
    for (const file of ['src/features/shell/ContextMenu.svelte', 'src/features/tools/ShortcutsPanel.svelte']) {
      const source = readFileSync(file, 'utf8');
      expect(source).toContain('commands()');
      expect(source.match(/keys: '(Ctrl|\?)/g) ?? []).toEqual(file.includes('ContextMenu') ? ["keys: 'Ctrl"] : []); // only "Report this…" (it needs the click)
    }
    expect(readFileSync('src/features/tools/ShortcutsPanel.svelte', 'utf8')).toContain('helpGroups()');
  });

  it('commands.svelte.ts only joins the list: no action of its own', () => {
    expect(readFileSync('src/features/shell/commands.svelte.ts', 'utf8')).not.toMatch(/\bid: '[a-z-]+',/);
  });
});
