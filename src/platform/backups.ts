// Restore from a backup: Rust lists, compares and restores (restore.rs). In a plain browser
// (npm run dev, the flows) the same rules run on the pretend files, with one sample backup.
import { invoke, isTauri } from '@tauri-apps/api/core';
import { compareFiles, dayFile, planRestore, type BackupFile, type Difference } from '../core/rules/restore';
import type { Storage } from './storage';

type Memory = Storage & { files: Map<string, string>; edit(path: string, text: string): void };
let memory: Memory | null = null;
const preview = new Map<string, Record<string, string>>();
const snapshot = () => Object.fromEntries(memory?.files ?? []);

/** The browser preview: a backup from yesterday whose today has one line less, so something differs. */
export function usePreviewBackups(files: Memory, today: string, yesterday: string): void {
  memory = files;
  const then = snapshot();
  const path = dayFile(today);
  if (then[path]) then[path] = then[path].trimEnd().split('\n').slice(0, -1).join('\n') + '\n';
  preview.set(yesterday, then);
  previewAt.set(yesterday, 1);
}

const previewAt = new Map<string, number>();
export const listBackups = async (): Promise<BackupFile[]> =>
  isTauri() ? invoke<BackupFile[]>('list_backups') : [...preview.keys()].map((name) => ({ name, at: previewAt.get(name) ?? 0 }));

export async function compareBackup(name: string): Promise<Difference[]> {
  if (isTauri()) return invoke<Difference[]>('compare_backup', { name });
  return compareFiles(preview.get(name) ?? {}, snapshot());
}

/** A file a restore changed: its fingerprint after (null = removed). Undo checks it didn't change since. */
export interface Touched {
  path: string;
  after: string | null;
}
/** What a restore did: the copy of now it made first, and the files it changed. */
export interface Restored {
  safety: string;
  touched: Touched[];
}

// The browser preview keeps the texts themselves as fingerprints.
const previewApply = (then: Record<string, string>, scope: (p: string) => boolean, safety: string): Restored | null => {
  const now = snapshot();
  const { writes, removes } = planRestore(then, now, null);
  const w = Object.entries(writes).filter(([p]) => scope(p));
  const r = removes.filter(scope);
  if (!w.length && !r.length) return null;
  preview.set(safety, now);
  previewAt.set(safety, Date.now());
  for (const [path, text] of w) memory!.edit(path, text);
  for (const path of r) memory!.files.delete(path);
  return { safety, touched: [...w.map(([path, text]) => ({ path, after: text })), ...r.map((path) => ({ path, after: null }))] };
};

/** Restores one day (`day`) or everything after a copy of now (`safety`, a "before-restore-…" name).
 *  Null: nothing differed, nothing done. Throws with the reason. */
export async function restoreBackup(name: string, day: string | null, safety: string): Promise<Restored | null> {
  if (isTauri()) return invoke<Restored | null>('restore_backup', { name, day, safety });
  const then = preview.get(name);
  if (!then || !memory) throw new Error("The backup isn't there");
  return previewApply(then, (p) => !day || p === dayFile(day), safety);
}

/** Undo of a restore: only the files it changed, from its copy, and only if none changed since. */
export async function undoRestore(done: Restored, copy: string): Promise<void> {
  if (isTauri()) {
    await invoke('undo_restore', { safety: done.safety, touched: done.touched, copy });
    return;
  }
  const then = preview.get(done.safety);
  if (!then || !memory) throw new Error("The copy isn't there");
  const now = snapshot();
  if (done.touched.some((t) => (now[t.path] ?? null) !== t.after)) throw new Error('It was changed again since, so nothing was undone.');
  const paths = new Set(done.touched.map((t) => t.path));
  previewApply(then, (p) => paths.has(p), copy);
}
