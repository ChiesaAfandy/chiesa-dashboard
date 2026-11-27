import { describe, expect, it } from 'vitest';
import { addReport, exportReports, parseReports, setDone, setText, takeReport } from '../src/features/tools/reportList';

const FILE = `# Reports\n\n_intro_\n\n## 2026-11-19 21.07 · Idea\n- [ ] Reports in the app _(partly 21 Nov)_\n![picture 1](shots/a-1.png)\n[▶ video 2](shots/a-2.mp4)\n_Right-clicked: Settings_\n_On screen: Home_\n\n## 2026-11-26 19.05 · Bug\n- [x] Cluttered rows\n`;

describe('report manager (report 19 Nov)', () => {
  it('reads each report: kind, when, text, note, pictures, context', () => {
    const [a, b] = parseReports(FILE, 'REPORTS.md');
    expect(a).toMatchObject({ kind: 'Idea', when: '2026-11-19 21.07', done: false, text: 'Reports in the app', note: 'partly 21 Nov', context: ['Right-clicked: Settings', 'On screen: Home'] });
    expect(a.shots).toEqual([{ name: 'a-1.png', label: 'picture 1', video: false }, { name: 'a-2.mp4', label: 'video 2', video: true }]);
    expect(b.done).toBe(true);
  });
  it('ticks, edits (keeping the note), archives and exports', () => {
    const head = '## 2026-11-19 21.07 · Idea';
    let text = setDone(FILE, head, true);
    expect(text).toContain('- [x] Reports in the app _(partly 21 Nov)_');
    text = setText(text, head, 'Reports\nin the app, with export');
    expect(text).toContain('- [x] Reports in the app, with export _(partly 21 Nov)_');
    const [rest, block] = takeReport(text, head);
    expect(parseReports(rest, 'REPORTS.md').map((r) => r.text)).toEqual(['Cluttered rows']);
    expect(addReport('', block, 'Archived reports')).toMatch(/^# Archived reports\n\n## 2026-11-19 21.07 · Idea\n- \[x\]/);
    expect(exportReports(parseReports(FILE, 'x'))).toBe('- [ ] **Idea** · 2026-11-19 21.07 · Reports in the app _(partly 21 Nov)_\n- [x] **Bug** · 2026-11-26 19.05 · Cluttered rows\n');
  });
  it('two reports in the same minute stay apart (report 27 Nov 23.57: Done crashed)', () => {
    const twin = '# Reports\n\n## 2026-11-27 02.14 · Bug\n- [x] first\n\n## 2026-11-27 02.14 · Bug\n- [ ] second\n';
    const list = parseReports(twin, 'R');
    expect(list.map((r) => r.nth)).toEqual([0, 1]);
    const text = setDone(twin, list[1].head, true, 1);
    expect(parseReports(text, 'R').map((r) => r.done)).toEqual([true, true]);
    expect(takeReport(twin, list[1].head, 1)[1]).toContain('second');
  });
});
