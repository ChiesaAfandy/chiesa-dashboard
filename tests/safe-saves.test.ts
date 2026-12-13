// Safe saves (audit 13 Dec, M1): a write never goes over a file that changed since
// the app read it. The memory storage keeps versions like Rust does (src-tauri/src/files.rs).
import { beforeEach, describe, expect, it } from 'vitest';
import { memoryStorage } from '../src/platform/storage.memory';
import { ChangedOnDisk, type Storage } from '../src/platform/storage';
import { editDoc } from '../src/core/files';
import { textLine, type Doc } from '../src/core/format/doc';
import { changedText, dropChanged, guarded, retryable, retryUnsaved, safety } from '../src/state/safety.svelte';
import { loadSettings, settings, updateSettings } from '../src/state/settings.svelte';

const DAY = 'Days/2026/2026-12-13.md';
const addLine = (raw: string) => (doc: Doc) => void doc.lines.push(textLine(raw));

beforeEach(() => void (safety.unsaved = []));

describe('safe saves', () => {
  it('refuses a write over a file changed in another app, and writes after a fresh read', async () => {
    const files = memoryStorage({ [DAY]: 'one\n' });
    expect(await files.read(DAY)).toBe('one\n');
    files.edit(DAY, 'one\nfrom Obsidian\n');
    await expect(files.write(DAY, 'mine\n')).rejects.toBeInstanceOf(ChangedOnDisk);
    expect(files.files.get(DAY)).toBe('one\nfrom Obsidian\n');
    await files.read(DAY);
    await files.write(DAY, 'mine\n');
    expect(files.files.get(DAY)).toBe('mine\n');
  });

  it('never writes over a file it has not read', async () => {
    const files = memoryStorage({ [DAY]: 'there already\n' });
    await expect(files.write(DAY, 'mine\n')).rejects.toBeInstanceOf(ChangedOnDisk);
    await files.write('Days/2026/new.md', 'new\n');
    expect(files.files.get('Days/2026/new.md')).toBe('new\n');
  });

  it('an edit redoes its change on top of a change made between its read and its write', async () => {
    const files = memoryStorage({ [DAY]: '- one\n' });
    let racing = true;
    const racy: Storage = {
      ...files,
      async write(path, text, base) {
        if (racing) {
          racing = false;
          files.edit(path, '- one\n- from Obsidian\n');
        }
        return files.write(path, text, base);
      },
    };
    const doc = await editDoc(racy, DAY, '', addLine('- from the dashboard'));
    const text = files.files.get(DAY)!;
    expect(text).toContain('from Obsidian');
    expect(text).toContain('from the dashboard');
    expect(doc).toBeTruthy();
  });

  it('an edit gives up after three refusals and writes nothing', async () => {
    const files = memoryStorage({ [DAY]: '- one\n' });
    let n = 0;
    const busy: Storage = { ...files, write: async (path, text, base) => (files.edit(path, `- busy ${n++}\n`), files.write(path, text, base)) };
    await expect(editDoc(busy, DAY, '', addLine('- mine'))).rejects.toBeInstanceOf(ChangedOnDisk);
    expect(n).toBe(3);
    expect(files.files.get(DAY)).toBe('- busy 2\n');
  });

  it('a refused write is not kept as "Not saved" (the caller redoes it)', async () => {
    const files = memoryStorage({ [DAY]: 'one\n' });
    const storage = guarded(files);
    await storage.read(DAY);
    files.edit(DAY, 'two\n');
    await expect(storage.write(DAY, 'mine\n')).rejects.toBeInstanceOf(ChangedOnDisk);
    expect(safety.unsaved).toHaveLength(0);
  });

  it('a failed save whose file was then changed in Obsidian stops retrying; Copy and Drop', async () => {
    const files = memoryStorage({ [DAY]: 'one\n' });
    let broken = true;
    const flaky: Storage = { ...files, write: (p, t, b) => (broken ? Promise.reject(new Error('disk full')) : files.write(p, t, b)) };
    const storage = guarded(flaky);
    await storage.read(DAY);
    await expect(storage.write(DAY, 'one\n- [x] ticked\n')).rejects.toThrow('disk full');
    expect(retryable()).toBe(true);

    files.edit(DAY, 'one\nfrom Obsidian\n'); // while the disk was unhappy
    await storage.read(DAY); // the screen reloads it: the retry must still use the old version
    broken = false;
    expect(await retryUnsaved(flaky)).toBe(false);
    expect(files.files.get(DAY)).toBe('one\nfrom Obsidian\n');
    expect(safety.unsaved[0]).toMatchObject({ changed: true, reason: "2026-12-13.md was changed in another app since, so it wasn't written over." });
    expect(retryable()).toBe(false);
    expect(changedText()).toBe('one\n- [x] ticked\n');

    dropChanged();
    expect(safety.unsaved).toHaveLength(0);
  });

  it('a newer save of the same file never clears "changed in another app"', async () => {
    const files = memoryStorage({ [DAY]: 'one\n' });
    let broken = true;
    const flaky: Storage = { ...files, write: (p, t, b) => (broken ? Promise.reject(new Error('disk full')) : files.write(p, t, b)) };
    const storage = guarded(flaky);
    await storage.read(DAY);
    await expect(storage.write(DAY, 'mine\n')).rejects.toThrow('disk full');
    files.edit(DAY, 'theirs\n');
    broken = false;
    await retryUnsaved(flaky);
    await storage.read(DAY);
    await storage.write(DAY, 'theirs\nand a tick\n'); // a new action on the same day
    expect(safety.unsaved).toHaveLength(1);
    expect(changedText()).toBe('mine\n');
  });

  it('an append keeps the version when it was ours, and forgets it when not', async () => {
    const files = memoryStorage({ 'log.md': 'a\n' });
    await files.read('log.md');
    await files.append('log.md', 'b\n');
    await files.write('log.md', 'c\n'); // still ours: allowed
    files.edit('log.md', 'other\n');
    await files.append('log.md', 'd\n');
    await expect(files.write('log.md', 'e\n')).rejects.toBeInstanceOf(ChangedOnDisk);
  });

  it('a setting saved after settings.json was edited by hand keeps both', async () => {
    const files = memoryStorage({});
    await loadSettings(files);
    const hand = JSON.parse(files.files.get('.dashboard/settings.json')!);
    hand.intentions = ['Breathe first'];
    files.edit('.dashboard/settings.json', JSON.stringify(hand));
    await updateSettings((s) => void (s.focus.goal = 6));
    const saved = JSON.parse(files.files.get('.dashboard/settings.json')!);
    expect(saved.intentions).toEqual(['Breathe first']);
    expect(saved.focus.goal).toBe(6);
    expect(settings.intentions).toEqual(['Breathe first']);
  });
});
