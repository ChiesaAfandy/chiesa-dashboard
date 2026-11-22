// The small Rust helpers for Settings and safety (src-tauri/src/safety.rs,
// notify.rs, overlay.rs). Outside Tauri (plain browser, tests) they quietly
// do nothing, so the screens still work there.

import { invoke, isTauri } from '@tauri-apps/api/core';

const call = async <T>(command: string, args: Record<string, unknown>, fallback: T): Promise<T> =>
  isTauri() ? invoke<T>(command, args) : fallback;

/** A Windows notification on the screen you are using. */
export const notify = (title: string, body: string) => call('notify', { title, body }, undefined).catch(() => undefined);

/** Zips the vault into `folder/<name>.zip`, keeping the newest `keep`. Returns the zip's path. */
export const backupVault = (vault: string, folder: string, name: string, keep: number) =>
  call<string>('backup_vault', { vault, folder, name, keep }, '');

/** Settings → "Delete all data": a zip first (`folder/<name>.zip`), then the dashboard's own folders go. Returns the zip's path. */
export const deleteAllData = (vault: string, folder: string, name: string) => call<string>('delete_all_data', { vault, folder, name }, '');

/** The newest backup's file name ("2026-11-17.zip"), or null. */
export const lastBackup = (folder: string) => call<string | null>('last_backup', { folder }, null);

/** Appends an error to errors.log in the app's log folder. */
export const logError = (text: string) => call('log_error', { text: `${new Date().toISOString()}  ${text}` }, undefined).catch(() => undefined);

/** Opens a folder in Explorer ("logs" = the app's log folder). */
export const openFolder = (path: string) => call('open_folder', { path }, undefined);

export const setAlwaysOnTop = (on: boolean) => call('set_always_on_top', { on }, undefined);

/** Overlay mode: a text field got or lost the cursor (the window may take the keyboard). */
export const setTyping = (typing: boolean) => call('set_typing', { typing }, undefined);

/** Settings → Start with Windows. */
export const getAutostart = () => call<boolean>('get_autostart', {}, false).catch(() => false);
export const setAutostart = (on: boolean) => call('set_autostart', { on }, undefined);
