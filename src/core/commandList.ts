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
  line: { date: string; id: string };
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

/** Keys used twice (a test keeps this empty). */
export function clashes(list: Command[]): string[] {
  const seen = new Map<string, string>();
  const out: string[] = [];
  for (const c of list) {
    if (!c.keys) continue;
    const k = c.keys.toLowerCase().replace(/\s/g, '');
    if (seen.has(k)) out.push(`${c.keys}: ${seen.get(k)} and ${c.name}`);
    else seen.set(k, c.name);
  }
  return out;
}
