// The one list of actions (foundation B4.1, B4.3, R5). Every action someone might want is declared once,
// by the module that brings it (`api.actions.add`) or by the core (its Tools entry), with its name, icon and key.
// Three doors read it:
//   · right-click: the item's own actions (`where: { on: kind }`), then the quick menu (actions with `menu`),
//   · Ctrl+K, the palette (every action, found by name; a selected line's actions first),
//   · ?, the Help sheet (the core's actions with a key, then one group per module, plus the reference keys below).
// So a new action shows up everywhere, and a key can't be listed twice.
// The list itself is joined in features/shell/commands.svelte.ts (it needs the app).

import type { DateItem } from './modules';
import type { OneRole } from './roles';

/** Help's two core groups (the core's own actions only), and "Pages" (Ctrl+K finds pages by "open page"). */
export type CoreGroup = 'From any app' | 'On the dashboard';
export type CommandGroup = CoreGroup | 'Pages';

/**
 * The kinds of thing an action can be done to (foundation B4.3, C6.1), declared once here like roles.
 * A module adds actions only on a declared kind; a new kind is added to this list.
 */
export const ITEM_KINDS = {
  line: { name: 'On a line' },
  'outside-event': { name: 'On an outside event' },
} as const;
export type ItemKind = keyof typeof ITEM_KINDS;
/** What each kind hands its actions: a journal line by its page and id; an outside event as the date spine gives it. */
export interface ItemOf {
  /** `row`: which copy on screen (the same line can be in a sheet and its panel at once); the module's own token, passed along untouched. */
  line: { date: string; id: string; row?: object };
  'outside-event': DateItem;
}

interface ActionBase {
  /** Unique across the app (a test checks). */
  id: string;
  /** The key, written the way it's shown: "Ctrl+Alt+.". Keys stay wired where they are; the list shows them. */
  keys?: string;
  /** A one-at-a-time role that must be filled for it to show (B3). */
  needs?: OneRole;
  /** `anywhere`: its place in the right-click quick menu. On an item: its order among that item's actions. A gap of 5 or more draws a line. */
  menu?: number;
  /** More words Ctrl+K finds it by ("hide" → "overlay"…). */
  words?: string;
}

/** An action you can run from anywhere, or while its module is open (a sheet, a panel or its full page). */
export interface AppAction extends ActionBase {
  /** What it does, in plain words; a getter where it changes ("Focus" / "Hide the Focus card"). */
  name: string;
  where: 'anywhere' | 'open';
  /** A Phosphor icon name (ui/icons.ts). */
  icon: string;
  /** The core's actions only: Help's group. Module actions have none: Help groups them by module. */
  group?: CoreGroup;
  /** Its place in Search's first rows, shown before you type. */
  first?: number;
  /** On or off, for a switch (Overlay mode). */
  on?: boolean;
  /** Only when this is true (Refresh only with an outside calendar). */
  when?: () => boolean;
  /** `full`: Shift+Enter in Ctrl+K. */
  run: (full?: boolean) => void;
}

/** An action on one item (right-click on it; Ctrl+K while it's selected). */
export interface ItemAction<K extends ItemKind> extends ActionBase {
  where: { on: K };
  /** A Phosphor icon name; a function of the item where it changes (Done's tick, Not done's arrow back). */
  icon: string | ((item: ItemOf[K]) => string);
  /** What it does; a function of the item where it changes ("Done" / "Not done"). */
  name: string | ((item: ItemOf[K]) => string);
  /** The plain name Help shows without an item ("Done"); required when `name` is a function (a test checks). */
  label?: string;
  /** Only when this is true for the item (Done only on an open or done task). */
  when?: (item: ItemOf[K]) => boolean;
  run: (item: ItemOf[K]) => void;
}
export type AnyItemAction = { [K in ItemKind]: ItemAction<K> }[ItemKind];

/** One action, as a module (or the core) declares it: `api.actions.add(action)` (foundation B4.3, C4.1). */
export type ActionDef = AppAction | AnyItemAction;

export const isItemAction = (a: ActionDef): a is AnyItemAction => typeof a.where === 'object';

/** An action as the three doors show it: the name read now, with its module (none for the core's). */
export interface Command {
  id: string;
  name: string;
  icon: string;
  keys?: string;
  /** The core's Help group, or "Pages". */
  group?: CommandGroup;
  /** The module that brought it; none for the core's own actions and the Pages list. */
  module?: { id: string; name: string };
  menu?: number;
  first?: number;
  words?: string;
  on?: boolean;
  run: (full?: boolean) => void;
}

/** Where actions come from: the core's Tools entry (id `tools`) or a module, with its actions. */
export interface ActionSource {
  id: string;
  name: string;
  actions: ActionDef[];
}
/** What decides whether an action shows now: is a role filled, is a module open. */
export interface ActionWorld {
  filled(role: OneRole): boolean;
  isOpen(module: string): boolean;
}

/** Shown now: its role is filled, its `when` holds, and an `open` action's module is open. */
export function showsNow(source: ActionSource, action: AppAction, world: ActionWorld): boolean {
  if (action.needs && !world.filled(action.needs)) return false;
  if (action.when && !action.when()) return false;
  return action.where === 'anywhere' || world.isOpen(source.id);
}

/** Every action you can run now (not on an item), in the sources' order. */
export function shownActions(sources: ActionSource[], world: ActionWorld): Array<{ source: ActionSource; action: AppAction }> {
  return sources.flatMap((source) => source.actions.filter((a): a is AppAction => !isItemAction(a) && showsNow(source, a, world)).map((action) => ({ source, action })));
}

/** One of an item's actions, read for that item now. */
export interface ItemEntry {
  id: string;
  icon: string;
  label: string;
  keys?: string;
  menu?: number;
  run: () => void;
}

/** What can be done to this item now: its kind's actions (from every source) whose role and `when` hold, in `menu` order. */
export function itemActionsFor(sources: ActionSource[], what: { kind: string; item: unknown } | null, world: ActionWorld): ItemEntry[] {
  if (!what || !(what.kind in ITEM_KINDS)) return [];
  const item = what.item as never;
  const read = (v: string | ((i: never) => string)) => (typeof v === 'function' ? v(item) : v);
  return sources
    .flatMap((s) => s.actions.filter(isItemAction).filter((a) => a.where.on === what.kind))
    .filter((a) => (!a.needs || world.filled(a.needs)) && (!a.when || (a.when as (i: unknown) => boolean)(item)))
    .map((a) => ({ id: a.id, icon: read(a.icon), label: read(a.name), keys: a.keys, menu: a.menu, run: () => (a.run as (i: unknown) => void)(item) }))
    .sort((a, b) => (a.menu ?? 0) - (b.menu ?? 0));
}

/** Entries (or quick-menu commands) with a line where the `menu` place jumps by 5 or more. */
export const withLines = <T extends { menu?: number }>(entries: T[]): Array<T | 'line'> =>
  entries.flatMap((e, i) => (i > 0 && (e.menu ?? 0) - (entries[i - 1].menu ?? 0) >= 5 ? ['line' as const, e] : [e]));

const keyOf = (k: string) => k.toLowerCase().replace(/\s/g, '');

/**
 * Keys never clash (foundation B4.2, spec 2026-12-18-actions rule 8), over every source's actions:
 *  · an `anywhere` key is unique app-wide and isn't the key of any `open` or item action, any reference key, or a global key;
 *  · an `open` key is unique among its own module's `open` actions and the `anywhere` keys;
 *  · an item key is unique within its kind (the same key on two kinds never meets);
 *  · two exceptions: Ctrl+K is Search on Home and the capture bar on the full page (a reference key), and an action
 *    whose key is a global key registered in Rust is that key's own entry when its id is the key's name there.
 * `global`: the Rust keys by their name in src-tauri/src/lib.rs ("capture" → "Ctrl+Alt+."). Returns the clashes, in words.
 */
export function keyProblems(sources: ActionSource[], reference: string[], global: Record<string, string>): string[] {
  const out: string[] = [];
  const all = sources.flatMap((s) => s.actions.filter((a) => a.keys).map((a) => ({ s, a, k: keyOf(a.keys!) })));
  const anywhere = all.filter(({ a }) => a.where === 'anywhere');
  const open = all.filter(({ a }) => a.where === 'open');
  const items = all.filter(({ a }) => isItemAction(a));
  const label = ({ s, a }: { s: ActionSource; a: ActionDef }) => `${s.name}'s ${a.id}`;
  anywhere.forEach((x, i) => {
    for (const y of anywhere.slice(i + 1)) if (y.k === x.k) out.push(`${x.a.keys}: ${label(x)} and ${label(y)} (anywhere)`);
    for (const y of [...open, ...items]) if (y.k === x.k) out.push(`${x.a.keys}: ${label(x)} (anywhere) and ${label(y)}`);
    if (x.k !== 'ctrl+k' && reference.map(keyOf).includes(x.k)) out.push(`${x.a.keys}: ${label(x)} and a reference key`);
  });
  open.forEach((x, i) => {
    for (const y of open.slice(i + 1)) if (y.s.id === x.s.id && y.k === x.k) out.push(`${x.a.keys}: ${label(x)} and ${label(y)} (while open)`);
  });
  items.forEach((x, i) => {
    const kind = (x.a as AnyItemAction).where.on;
    for (const y of items.slice(i + 1)) if ((y.a as AnyItemAction).where.on === kind && y.k === x.k) out.push(`${x.a.keys}: ${label(x)} and ${label(y)} (on ${kind})`);
  });
  for (const [name, key] of Object.entries(global)) {
    for (const x of all) if (x.k === keyOf(key) && x.a.id !== name) out.push(`${key}: ${label(x)} uses the global key of "${name}"`);
  }
  return out;
}

/** Keys that aren't commands: they work inside something (a line, the full page). Shown on the Help sheet. */
export const REFERENCE_KEYS: { name: string; keys: [string, string][] }[] = [
  {
    name: 'Anywhere on the dashboard',
    keys: [
      ['Right-click', 'The quick menu'],
      ['Esc', 'Close the top thing'],
      ['← →', 'Flip the tabs of what’s open'],
      ['Click empty space', 'Close what’s open'],
      ['Start typing', 'Capture: Home opens the box with what you typed'],
    ],
  },
  {
    name: 'Writing a line',
    keys: [
      ['Tab', 'Task · event · note · mood'],
      ['15.00', 'An event at that time (also “tmr 15.00”, “at 9”)'],
      ['#wo', 'Tags it (otherwise Me)'],
      ['fri · tmr · 21 nov', 'Sends it to that day; × on the chip keeps the words'],
      ['/f  /s  /r', 'To Future · Someday · Routines'],
      ['Enter', 'Saves; the line stays open for the next one'],
      ['↑ on an empty line', 'Edit the last line'],
    ],
  },
  {
    // What's left of "On a line" that isn't an action (G3: a line's actions come from the Journal's group).
    name: 'Between lines',
    keys: [
      ['↑ ↓', 'Move between lines'],
      ['Double-click', 'Edit'],
    ],
  },
  {
    name: 'Search and the palette (Ctrl+K)',
    keys: [
      ['↑ ↓', 'Pick a row'],
      ['Enter', 'Run it, or open a line in its small sheet'],
      ['Shift+Enter', 'Open in the full page'],
    ],
  },
  {
    name: 'Full page',
    keys: [
      ['← → ↑ ↓', 'The other pages (the diamonds round the clock)'],
      ['Ctrl+K', 'The capture bar'],
    ],
  },
];

/** Every word of the query starts a word of the name or the extra words (any order, capitals and accents ignored). */
export function matches(command: Command, query: string): boolean {
  const plain = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  const words = plain(`${command.name} ${command.words ?? ''} ${command.group === 'Pages' ? 'open page' : ''}`).split(/[^\p{L}\p{N}]+/u);
  const asked = plain(query).split(/\s+/).filter(Boolean);
  return asked.length > 0 && asked.every((q) => words.some((w) => w.startsWith(q)));
}
