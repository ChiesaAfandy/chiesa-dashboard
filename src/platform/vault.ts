// Where the journal lives on this computer. Chosen once, on first launch,
// and remembered per device (it is not part of the synced vault).

import { invoke, isTauri } from '@tauri-apps/api/core';
import { open } from '@tauri-apps/plugin-dialog';

const KEY = 'vaultPath';

export function savedVault(): string | null {
  return localStorage.getItem(KEY);
}

/** Opens the folder picker. Returns the chosen folder, or null if cancelled. */
export async function pickVault(): Promise<string | null> {
  if (!isTauri()) return null;
  const folder = await open({ directory: true, title: 'Choose your journal folder' });
  if (typeof folder !== 'string') return null;
  localStorage.setItem(KEY, folder);
  return folder;
}

/** Whether the saved journal folder is still there (moved, renamed or a drive not plugged in → false).
 *  Checked at start-up, so a missing folder asks where it went instead of starting an empty journal. */
export async function folderExists(path: string): Promise<boolean> {
  return (await invoke<number | null>('modified', { path })) !== null;
}

/** A short name for this device, used in the history file's name. */
export function deviceName(): string {
  let name = localStorage.getItem('deviceName');
  if (!name) {
    name = `pc-${Math.random().toString(36).slice(2, 6)}`;
    localStorage.setItem('deviceName', name);
  }
  return name;
}
