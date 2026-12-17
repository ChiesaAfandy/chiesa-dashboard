// The one list of commands (foundation B4.1, R5). Every action someone might want is
// registered once, with its name, icon and key. Three doors read it:
//   · the right-click quick menu (commands with `menu`),
//   · Ctrl+K, the palette (every command, found by name),
//   · ?, the Help sheet (every command with a key, plus the reference keys below).
// So a new command shows up everywhere, and a key can't be listed twice.
// The list itself is built in features/shell/commands.svelte.ts (it needs the app).

export type CommandGroup = 'From any app' | 'On the dashboard' | 'Pages';

export interface Command {
  id: string;
  name: string;
  /** A Phosphor icon name (ui/icons.ts). */
  icon: string;
  /** The key, written the way it's shown: "Ctrl+Alt+.". */
  keys?: string;
  group: CommandGroup;
  /** Place in the right-click quick menu (lower first); missing = not in that menu. A 10s gap draws a line. */
  menu?: number;
  /** More words the palette finds it by ("hide" → "overlay"…). */
  words?: string;
  /** On or off, for a switch (Overlay mode). */
  on?: boolean;
  /** `full`: Shift+Enter in the palette (pages open their full page). */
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
    name: 'On a line',
    keys: [
      ['↑ ↓', 'Move between lines'],
      ['Space', 'Done'],
      ['E or Enter', 'Edit'],
      ['T · M · #', 'Top 3 · move · tag'],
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
