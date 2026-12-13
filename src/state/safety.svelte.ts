// Keeping the journal safe on this PC.
//  - Backups: one zip of the whole vault per day, in a folder outside it
//    ("D:\Dashboard\Backups" next to "D:\Dashboard\Journal"), kept in rotation by Rust
//    (src-tauri/src/safety.rs): the last 7 days, 4 weeks and 12 months.
//  - Delete all data: one "before-delete" zip in the backups folder, then the
//    journal's own folders go and this PC's settings are cleared (first run again).
//  - Not saved: a write that failed is kept here and tried again every 30 s
//    (and on "Retry"), so nothing typed is lost while the disk is unhappy. If the file
//    was changed in another app meanwhile, the retry stops instead of writing over it
//    (safe saves): the chip offers "Copy my version" and "Drop my version".

import { isChangedOnDisk, type Storage, type Version } from '../platform/storage';
import { backupVault, deleteAllData, lastBackup, logError } from '../platform/native';

export const safety = $state({
  vault: '',
  /** Where the zips go (src-tauri/src/places.rs: "Backups" next to the journal folder). */
  backupFolder: '',
  backup: { last: null as string | null, busy: false, error: '' },
  /**
   * Writes that failed, newest last: path → text. Shown as the red "Not saved" chip.
   * `base` is the version the write was made against; `changed`: the file was changed
   * in another app since, so it isn't tried again (Copy my version / Drop my version).
   */
  unsaved: [] as Array<{ path: string; text: string; reason: string; base?: Version; changed?: boolean }>,
});

export const backupFolder = () => safety.backupFolder;

/** Today's zip, if it is not there yet. `name` is the date ("2026-11-17"). */
/** The daily backup (once a day; `fresh`: Back up now, which makes today's zip again). True when it worked. */
export async function backupToday(today: string, fresh = false): Promise<boolean> {
  if (!safety.vault || safety.backup.busy) return false;
  safety.backup.busy = true;
  try {
    await backupVault(today, fresh);
    safety.backup.last = await lastBackup();
    safety.backup.error = '';
    return true;
  } catch (error) {
    safety.backup.error = String(error);
    void logError(`Backup failed: ${error}`);
    return false;
  } finally {
    safety.backup.busy = false;
  }
}

/** What survives "Delete all data" on this PC: the PC's name in history files (and the old journal-folder key;
 *  where the folders are is kept by Rust, src-tauri/src/places.rs). */
const KEEP_ON_DELETE = ['vaultPath', 'deviceName'];

/**
 * Settings → "Delete all data". Zips everything first ("before-delete-2026-11-22-2045.zip");
 * if the zip fails, nothing is deleted. Then the journal's own folders go, this PC's
 * settings are cleared, and the app starts again at the Welcome screen.
 */
export async function deleteEverything(now: Date): Promise<void> {
  const stamp = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}-${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}`;
  if (safety.vault) await deleteAllData(`before-delete-${stamp}`);
  for (const key of Object.keys(localStorage)) if (!KEEP_ON_DELETE.includes(key)) localStorage.removeItem(key);
  location.reload();
}

/**
 * Wraps the vault storage: a failed write or append is remembered (and the
 * error still thrown, so the command says it). Retrying writes the newest
 * text of each file.
 */
export function guarded(storage: Storage): Storage {
  // A "changed in another app" entry stays until Copy or Drop, whatever happens to its file.
  const keep = (path: string, text: string, error: unknown, base: Version | undefined) => {
    safety.unsaved = [...safety.unsaved.filter((u) => u.path !== path || u.changed), { path, text, reason: String(error), base }];
    void logError(`Not saved: ${path}: ${error}`);
  };
  return {
    ...storage,
    async write(path, text, base) {
      const against = base !== undefined ? base : storage.seen?.(path);
      try {
        await storage.write(path, text, base);
        // A newer save of this file went through: an older failed one for it is replaced
        // (it was made on an older read); its text goes to the log, so nothing silently disappears.
        for (const old of safety.unsaved.filter((u) => u.path === path && !u.changed && u.text !== text)) {
          void logError(`Replaced by a newer save: ${path}\n${old.text}`);
        }
        safety.unsaved = safety.unsaved.filter((u) => u.path !== path || u.changed);
      } catch (error) {
        // Refused because the file changed on disk: the caller reads again and redoes it
        // (or says so), so there is nothing to keep and try again.
        if (!isChangedOnDisk(error)) keep(path, text, error, against);
        throw error;
      }
    },
    async append(path, text) {
      try {
        await storage.append(path, text);
      } catch (error) {
        // An append that failed: keep the whole intended file.
        const now = (await storage.read(path).catch(() => '')) ?? '';
        keep(path, now + text, error, storage.seen?.(path));
        throw error;
      }
    },
  };
}

/** Tries the failed writes again (not the ones changed in another app). Returns true when all are saved now. */
export async function retryUnsaved(storage: Storage): Promise<boolean> {
  for (const item of [...safety.unsaved]) {
    if (item.changed) continue;
    try {
      await storage.write(item.path, item.text, item.base ?? null);
      safety.unsaved = safety.unsaved.filter((u) => u !== item);
    } catch (error) {
      item.reason = isChangedOnDisk(error) ? error.message : String(error);
      if (isChangedOnDisk(error)) item.changed = true;
    }
  }
  return safety.unsaved.length === 0;
}

/** Something still to try again (the 30 s timer skips the rest). */
export const retryable = () => safety.unsaved.some((u) => !u.changed);

/** "Drop my version": the kept text goes to the log file first, then off the chip. */
export function dropChanged(): void {
  for (const item of safety.unsaved.filter((u) => u.changed)) {
    void logError(`Dropped (changed in another app): ${item.path}\n${item.text}`);
  }
  safety.unsaved = safety.unsaved.filter((u) => !u.changed);
}

/** "Copy my version": the kept text of the files changed in another app. */
export const changedText = () =>
  safety.unsaved
    .filter((u) => u.changed)
    .map((u) => u.text)
    .join('\n\n');
