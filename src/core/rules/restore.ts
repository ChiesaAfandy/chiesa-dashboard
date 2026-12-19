// Restore from a backup (spec docs/specs/2026-12-14-restore.md): the words and the comparing,
// pure. Rust does the real restore (src-tauri/src/restore.rs); the browser preview uses
// `compareFiles` and `planRestore` on its pretend files, so both follow the same rules.
import { shortDate } from '../dates/time';

export type BackupKind = 'daily' | 'beforeDelete' | 'beforeRestore';

export interface Backup {
  /** The zip's name without ".zip" (what Rust is sent). */
  name: string;
  kind: BackupKind;
  /** yyyy-mm-dd */
  date: string;
  /** "02.40" for a before-… copy. */
  time: string;
}

const DAILY = /^(\d{4}-\d{2}-\d{2})$/;
const BEFORE = /^before-(delete|restore)-(\d{4}-\d{2}-\d{2})-(\d{2})(\d{2})(\d{2})?(?:-\d+)?$/; // "-2": a second copy in the same second

export function parseBackup(name: string): Backup | null {
  const daily = DAILY.exec(name);
  if (daily) return { name, kind: 'daily', date: daily[1], time: '' };
  const before = BEFORE.exec(name);
  if (!before) return null;
  return { name, kind: before[1] === 'delete' ? 'beforeDelete' : 'beforeRestore', date: before[2], time: `${before[3]}.${before[4]}` };
}

/** A zip in Backups and when it was written (ms; Rust reads the file's time). */
export interface BackupFile {
  name: string;
  at: number;
}

/** Known backups, newest written first: a daily zip is named by journal day, a copy by the
 *  clock, so their names alone don't order them (review of PR #11). */
export function sortBackups(files: BackupFile[]): Backup[] {
  return files
    .map((f) => ({ b: parseBackup(f.name), at: f.at }))
    .filter((x): x is { b: Backup; at: number } => !!x.b)
    .sort((x, y) => y.at - x.at || y.b.name.localeCompare(x.b.name))
    .map((x) => x.b);
}

export const KIND_WORD: Record<BackupKind, string> = { daily: 'daily', beforeDelete: 'before Delete all data', beforeRestore: 'before a restore' };

/** "Sat 13 Dec 2026", "Thu 27 Nov 2026 02.11" */
export const backupTitle = (b: Backup) => `${shortDate(b.date)} ${b.date.slice(0, 4)}${b.time ? ` ${b.time}` : ''}`;
/** "Sat 13 Dec" (the button and the toast) */
export const backupShort = (b: Backup) => shortDate(b.date) + (b.time ? ` ${b.time}` : '');

/** One journal file that differs: its lines in the backup (`then`) and now (`now`); null = no file. */
export interface Difference {
  path: string;
  then: number | null;
  now: number | null;
}

/** The files a restore puts back: the dashboard's own folders, never `.dashboard/` (Rust: `restorable`). */
export const restorable = (path: string) => /^(Days|Months|Journal)\//.test(path) && path.endsWith('.md');

/** Journal lines ("- …", indented too), not the file's header (Rust: `lines`). */
const lineCount = (text: string) => text.split('\n').filter((l) => /^\s*- /.test(l)).length;

export function compareFiles(then: Record<string, string>, now: Record<string, string>): Difference[] {
  const paths = [...new Set([...Object.keys(then), ...Object.keys(now)])].filter(restorable).sort();
  return paths
    .filter((p) => then[p] !== now[p])
    .map((p) => ({ path: p, then: p in then ? lineCount(then[p]) : null, now: p in now ? lineCount(now[p]) : null }));
}

/** What a restore changes (`day`: only that day's file). */
export function planRestore(then: Record<string, string>, now: Record<string, string>, day: string | null) {
  const inScope = (p: string) => restorable(p) && (!day || p === dayFile(day));
  const writes = Object.fromEntries(Object.entries(then).filter(([p, t]) => inScope(p) && now[p] !== t));
  const removes = Object.keys(now).filter((p) => inScope(p) && !(p in then));
  return { writes, removes };
}

export const dayFile = (date: string) => `Days/${date.slice(0, 4)}/${date}.md`;
const DAY = /^Days\/\d{4}\/(\d{4}-\d{2}-\d{2})\.md$/;

/** A row of "Compared with now". */
export interface Row {
  path: string;
  /** The day, for a day file (Restore this day). */
  date: string | null;
  label: string;
  detail: string;
  /** Restore this day: a day file the backup has. */
  restorable: boolean;
}

export function rows(diffs: Difference[]): Row[] {
  return diffs
    .map((d) => {
      const date = DAY.exec(d.path)?.[1] ?? null;
      const label = date ? shortDate(date) : d.path.replace(/^(Journal|Months)\//, '').replace(/\.md$/, '');
      const detail = d.then === null ? 'not in this backup' : d.now === null ? 'missing now' : `${d.then} ${d.then === 1 ? 'line' : 'lines'} then · ${d.now} now`;
      return { path: d.path, date, label, detail, restorable: !!date && d.then !== null };
    })
    .sort((a, b) => (a.date && b.date ? b.date.localeCompare(a.date) : a.date ? -1 : b.date ? 1 : a.label.localeCompare(b.label)));
}

/** The confirm's small line: "3 days go back, 1 day made since is removed. A copy of now is saved first." */
export function everythingNote(diffs: Difference[]): string {
  const back = diffs.filter((d) => d.then !== null).length;
  const gone = diffs.filter((d) => d.then === null).length;
  const files = (n: number) => `${n} ${diffs.every((d) => DAY.test(d.path)) ? (n === 1 ? 'day' : 'days') : n === 1 ? 'file' : 'files'}`;
  const parts = [back ? `${files(back)} ${back === 1 ? 'goes' : 'go'} back` : '', gone ? `${files(gone)} made since ${gone === 1 ? 'is' : 'are'} removed` : ''].filter(Boolean);
  return `${parts.join(', ')}. A copy of now is saved first.`.replace(/^\. /, '');
}

/** `before-restore-2026-12-14-024005`: the copy of now (seconds, so an Undo right after gets its own). */
export function safetyName(now: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `before-restore-${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}-${p(now.getHours())}${p(now.getMinutes())}${p(now.getSeconds())}`;
}
