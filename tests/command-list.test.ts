import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { clashes, matches, REFERENCE_KEYS, type Command } from '../src/core/commandList';

const cmd = (name: string, extra: Partial<Command> = {}): Command => ({ id: name, name, icon: 'circle', group: 'On the dashboard', run: () => {}, ...extra });

describe('one command list (R5)', () => {
  it('finds a command by the start of its words, in any order', () => {
    expect(matches(cmd('Hide the dashboard', { words: 'show visibility' }), 'hid')).toBe(true);
    expect(matches(cmd('Hide the dashboard'), 'dash hi')).toBe(true);
    expect(matches(cmd('Settings', { words: 'theme dark' }), 'dark')).toBe(true);
    expect(matches(cmd('Settings'), 'w')).toBe(false); // not inside a word
    expect(matches(cmd('Journal · Month', { group: 'Pages' }), 'open month')).toBe(true);
  });
  it('a key used twice is a clash', () => {
    expect(clashes([cmd('A', { keys: 'Ctrl+K' }), cmd('B', { keys: 'ctrl + k' })])).toHaveLength(1);
  });
  it('the real list has no clashes, and the reference keys don’t repeat a command key', () => {
    const source = readFileSync('src/features/shell/commands.svelte.ts', 'utf8');
    const keys = [...source.matchAll(/keys: '([^']+)'/g)].map((m) => m[1].toLowerCase().replace(/\s/g, ''));
    expect(new Set(keys).size).toBe(keys.length);
    const reference = REFERENCE_KEYS.flatMap((g) => g.keys.map(([k]) => k.toLowerCase().replace(/\s/g, '')));
    for (const k of keys) if (k !== 'ctrl+k') expect(reference).not.toContain(k); // Ctrl+K means the capture bar on the full page
  });
  it('the quick menu and Help are generated from the list (no hand-written key lists)', () => {
    for (const file of ['src/features/shell/ContextMenu.svelte', 'src/features/tools/ShortcutsPanel.svelte']) {
      const source = readFileSync(file, 'utf8');
      expect(source).toContain('commands()');
      expect(source.match(/keys: '(Ctrl|\?)/g) ?? []).toEqual(file.includes('ContextMenu') ? ["keys: 'Ctrl"] : []); // only "Report this…" (it needs the click)
    }
  });
});
