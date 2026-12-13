// Restore from a backup: Rust lists, compares and restores (restore.rs). In a plain browser
// (npm run dev, the flows) the same rules run on the pretend files, with one sample backup.
import { invoke, isTauri } from '@tauri-apps/api/core';
import { compareFiles, dayFile, planRestore, type Difference } from '../core/rules/restore';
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
}

export const listBackups = async (): Promise<string[]> => (isTauri() ? invoke<string[]>('list_backups') : [...preview.keys()]);

export async function compareBackup(name: string): Promise<Difference[]> {
  if (isTauri()) return invoke<Difference[]>('compare_backup', { name });
  return compareFiles(preview.get(name) ?? {}, snapshot());
}

/** Restores one day (`day`) or everything after saving now as `safety`; throws with the reason. */
export async function restoreBackup(name: string, day: string | null, safety: string): Promise<void> {
  if (isTauri()) {
    await invoke('restore_backup', { name, day, safety });
    return;
  }
  const then = preview.get(name);
  if (!then || !memory) throw new Error('The backup isn\'t there');
  preview.set(safety, snapshot());
  const { writes, removes } = planRestore(then, snapshot(), day);
  for (const [path, text] of Object.entries(writes)) memory.edit(path, text);
  for (const path of removes) memory.files.delete(path);
}
