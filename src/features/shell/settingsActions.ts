// Settings' actions (foundation B2.8, B2.10): the settings themselves, backup and restore with its Undo,
// updates and Restart, another journal folder, delete everything. The PageContext's `prefs`.
import type { PageContext } from '../../core/modules';
import { safetyName } from '../../core/rules/restore';
import { restoreBackup, undoRestore } from '../../platform/backups';
import { getAutostart, openFolder, setAlwaysOnTop, setAutostart } from '../../platform/native';
import { pickPlace } from '../../platform/vault';
import { plainFiles, reloadVault } from '../../state/journal.svelte';
import { backupFolder, backupToday, deleteEverything, retryUnsaved, safety } from '../../state/safety.svelte';
import { device, setDevice, settings, updateSettings } from '../../state/settings.svelte';
import { setOverlayMode, showToast, showUndoable } from '../../state/ui.svelte';
import { checkForUpdates, installUpdate, updates } from '../../state/updates.svelte';
import { flushUsage } from '../../state/usage.svelte';
import { vault } from '../../state/vault.svelte';

/** Restart to update: today's backup made again from the journal as it is now, the logs written, then the installer. */
export async function restartToUpdate(): Promise<void> {
  await installUpdate(async () => {
    // The installer ends the app: nothing waiting to be saved may be lost, and the backup must be fresh.
    if (safety.unsaved.length) await retryUnsaved(plainFiles());
    if (safety.unsaved.length) throw new Error("some changes aren't saved yet (see the Not saved chip)");
    for (let i = 0; i < 20 && safety.backup.busy; i++) await new Promise((r) => setTimeout(r, 250)); // a daily backup still running
    if (!(await backupToday(vault.today, true))) throw new Error(safety.backup.error || "the backup didn't finish");
    await flushUsage();
  });
}

export const prefs: PageContext['prefs'] = {
  get shared() {
    return settings;
  },
  update: updateSettings,
  get device() {
    return device;
  },
  setDevice(patch) {
    setDevice(patch);
    if (patch.overlay !== undefined) setOverlayMode(patch.overlay);
    if (patch.alwaysOnTop !== undefined) void setAlwaysOnTop(patch.alwaysOnTop);
  },
  get vault() {
    return safety.vault;
  },
  get backup() {
    return { ...safety.backup, folder: backupFolder() };
  },
  backupNow: async () => {
    // Today's zip is made again from the journal as it is now, and says so (08 step 33, 14 Dec).
    if (await backupToday(vault.today, true)) showToast('Backup saved');
  },
  // Restore from a backup (spec 2026-12-14): Rust makes the copy of now, checks, replaces,
  // and changes nothing if a step fails. Undo restores from that copy the same way.
  updates,
  checkForUpdates,
  restartToUpdate,
  restoreBackup: async (name, day, label) => {
    let done;
    try {
      done = await restoreBackup(name, day, safetyName(new Date()));
    } catch (error) {
      return String(error).replace(/^Error: /, '');
    }
    if (!done) {
      showToast('Same as now.'); // nothing differed: no copy, no Undo
      return '';
    }
    await reloadVault();
    dispatchEvent(new Event('journal-restored')); // the Restore page compares again
    const restored = done;
    // Undo puts back only what the restore changed, and refuses if any of it changed since.
    showUndoable(`Restored · ${label}`, async () => {
      await undoRestore(restored, safetyName(new Date()));
      await reloadVault();
      dispatchEvent(new Event('journal-restored'));
    });
    return '';
  },
  // Another journal folder (Settings → Files and safety): remembered, then the app restarts with it.
  async changeVault() {
    await flushUsage(); // into the folder it happened in, before Rust switches to the new one
    if (await pickPlace('vault')) location.reload();
  },
  deleteAll: async () => {
    await flushUsage();
    await deleteEverything(new Date());
  },
  openFolder(which) {
    void openFolder(which).catch((error) => showToast(String(error)));
  },
  getAutostart,
  async setAutostart(on) {
    await setAutostart(on);
  },
};
