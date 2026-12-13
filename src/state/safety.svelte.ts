// Keeping the journal safe on this PC.
//  - Backups: one zip of the whole vault per day, in a folder outside it
//    ("D:\Dashboard\Backups" next to "D:\Dashboard\Journal"), newest 14 kept.
//  - Delete all data: one "before-delete" zip in the backups folder, then the
//    journal's own folders go and this PC's settings are cleared (first run again).
//  - Not saved: a write that failed is kept here and tried again every 30 s
//    (and on "Retry"), so nothing typed is lost while the disk is unhappy.

import type { Storage } from '../platform/storage';
import { backupVault, deleteAllData, lastBackup, logError } from '../platform/native';
import { defaultBackupFolder, device } from './settings.svelte';

export const KEEP_BACKUPS = 14;

export const safety = $state({
  vault: '',
  backup: { last: null as string | null, busy: false, error: '' },
  /** Writes that failed, newest last: path → text. Shown as the red "Not saved" chip. */
  unsaved: [] as Array<{ path: string; text: string; reason: string }>,
});

export const backupFolder = () => device.backupFolder || (safety.vault ? defaultBackupFolder(safety.vault) : '');

/** Today's zip, if it is not there yet. `name` is the date ("2026-11-17"). */
export async function backupToday(today: string): Promise<void> {
  if (!safety.vault || safety.backup.busy) return;
  safety.backup.busy = true;
  try {
    await backupVault(safety.vault, backupFolder(), today, KEEP_BACKUPS);
    safety.backup.last = await lastBackup(backupFolder());
    safety.backup.error = '';
  } catch (error) {
    safety.backup.error = String(error);
    void logError(`Backup failed: ${error}`);
  } finally {
    safety.backup.busy = false;
  }
}

/** What survives "Delete all data" on this PC: where the journal folder is, and the PC's name in history files. */
const KEEP_ON_DELETE = ['vaultPath', 'deviceName'];

/**
 * Settings → "Delete all data". Zips everything first ("before-delete-2026-11-22-2045.zip");
 * if the zip fails, nothing is deleted. Then the journal's own folders go, this PC's
 * settings are cleared, and the app starts again at the Welcome screen.
 */
export async function deleteEverything(now: Date): Promise<void> {
  const stamp = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}-${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}`;
  if (safety.vault) await deleteAllData(safety.vault, backupFolder(), `before-delete-${stamp}`);
  for (const key of Object.keys(localStorage)) if (!KEEP_ON_DELETE.includes(key)) localStorage.removeItem(key);
  location.reload();
}

/**
 * Wraps the vault storage: a failed write or append is remembered (and the
 * error still thrown, so the command says it). Retrying writes the newest
 * text of each file.
 */
export function guarded(storage: Storage): Storage {
  const keep = (path: string, text: string, error: unknown) => {
    safety.unsaved = [...safety.unsaved.filter((u) => u.path !== path), { path, text, reason: String(error) }];
    void logError(`Not saved: ${path}: ${error}`);
  };
  return {
    ...storage,
    async write(path, text) {
      try {
        await storage.write(path, text);
        safety.unsaved = safety.unsaved.filter((u) => u.path !== path);
      } catch (error) {
        keep(path, text, error);
        throw error;
      }
    },
    async append(path, text) {
      try {
        await storage.append(path, text);
      } catch (error) {
        // An append that failed: keep the whole intended file.
        keep(path, ((await storage.read(path).catch(() => '')) ?? '') + text, error);
        throw error;
      }
    },
  };
}

/** Tries the failed writes again. Returns true when all are saved now. */
export async function retryUnsaved(storage: Storage): Promise<boolean> {
  for (const item of [...safety.unsaved]) {
    try {
      await storage.write(item.path, item.text);
      safety.unsaved = safety.unsaved.filter((u) => u !== item);
    } catch (error) {
      item.reason = String(error);
    }
  }
  return safety.unsaved.length === 0;
}
