import { describe, expect, it } from 'vitest';
import { backupTitle, compareFiles, everythingNote, parseBackup, planRestore, rows, safetyName, sortBackups } from '../src/core/rules/restore';

describe('restore from a backup (spec 2026-12-14)', () => {
  it('reads the three kinds of backup, newest first', () => {
    const at = (name: string, t: number) => ({ name, at: t });
    const list = sortBackups([at('2026-12-13', 300), at('before-delete-2026-11-27-0211', 100), at('before-restore-2026-12-14-024005', 400), at('notes', 500), at('2026-12-12', 200)]);
    expect(list.map((b) => b.name)).toEqual(['before-restore-2026-12-14-024005', '2026-12-13', '2026-12-12', 'before-delete-2026-11-27-0211']);
    expect(backupTitle(parseBackup('2026-12-13')!)).toBe('Sun 13 Dec 2026');
    expect(backupTitle(parseBackup('before-delete-2026-11-27-0211')!)).toBe('Fri 27 Nov 2026 02.11');
  });

  it('orders by when each zip was written, not by its name (a copy at 02.30 belongs to the day before)', () => {
    const list = sortBackups([{ name: 'before-restore-2026-12-15-023000', at: 100 }, { name: '2026-12-15', at: 200 }, { name: 'before-restore-2026-12-15-060338', at: 300 }]);
    expect(list.map((b) => b.name)).toEqual(['before-restore-2026-12-15-060338', '2026-12-15', 'before-restore-2026-12-15-023000']);
  });

  it('counts journal lines, not the file\'s header', () => {
    const empty = '---\nmood:\nclosed:\n---\n## Log\n';
    expect(compareFiles({ 'Days/2026/2026-12-14.md': empty }, { 'Days/2026/2026-12-14.md': empty + '- one\n  - nested\n' })).toEqual([{ path: 'Days/2026/2026-12-14.md', then: 0, now: 2 }]);
  });

  it('compares only the journal files, never .dashboard', () => {
    const then = { 'Days/2026/2026-12-10.md': '- a\n- b\n', 'Journal/Future.md': '- f', '.dashboard/settings.json': 'old', 'Other/x.md': 'a' };
    const now = { 'Days/2026/2026-12-10.md': '- a\n', 'Days/2026/2026-12-14.md': '- new', 'Journal/Future.md': '- f', '.dashboard/settings.json': 'new', 'Other/x.md': 'b' };
    expect(compareFiles(then, now)).toEqual([
      { path: 'Days/2026/2026-12-10.md', then: 2, now: 1 },
      { path: 'Days/2026/2026-12-14.md', then: null, now: 1 },
    ]);
    expect(planRestore(then, now, null)).toEqual({ writes: { 'Days/2026/2026-12-10.md': '- a\n- b\n' }, removes: ['Days/2026/2026-12-14.md'] });
    expect(planRestore(then, now, '2026-12-10')).toEqual({ writes: { 'Days/2026/2026-12-10.md': '- a\n- b\n' }, removes: [] });
  });

  it('words the rows and the confirm', () => {
    const diffs = [
      { path: 'Days/2026/2026-12-10.md', then: 12, now: 14 },
      { path: 'Days/2026/2026-12-14.md', then: null, now: 1 },
      { path: 'Days/2026/2026-12-11.md', then: 3, now: null },
    ];
    expect(rows(diffs).map((r) => [r.label, r.detail, r.restorable])).toEqual([
      ['Mon 14 Dec', 'not in this backup', false],
      ['Fri 11 Dec', 'missing now', true],
      ['Thu 10 Dec', '12 lines then · 14 now', true],
    ]);
    expect(everythingNote(diffs)).toBe('2 days go back, 1 day made since is removed. A copy of now is saved first.');
    expect(everythingNote([{ path: 'Journal/Future.md', then: 1, now: 2 }])).toBe('1 file goes back. A copy of now is saved first.');
  });

  it('names the copy of now down to the second, so an Undo right after gets its own', () => {
    expect(safetyName(new Date(2026, 11, 14, 2, 40, 5))).toBe('before-restore-2026-12-14-024005');
    expect(parseBackup('before-restore-2026-12-14-024005')?.kind).toBe('beforeRestore');
    expect(parseBackup('before-restore-2026-12-14-024005-2')?.time).toBe('02.40');
  });
});
