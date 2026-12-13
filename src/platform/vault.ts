// Where the journal, its backups and the reports live on this computer (src-tauri/src/places.rs).
// Rust owns these places (audit 13 Dec): the page only reads them, and a folder changes only
// through the folder picker Rust opens. Nothing here is part of the synced vault.

import { invoke, isTauri } from '@tauri-apps/api/core';

export type Places = { vault: string | null; vaultExists: boolean; backups: string | null; reports: string };

/** Before 1.10 the page remembered the folders itself; these keys are handed to Rust once. */
const OLD_VAULT = 'vaultPath';
const OLD_DEVICE = 'device';

/** Where things are. The first time (1.10), Rust takes over the folders this PC remembered. */
export async function places(): Promise<Places> {
  let device: { backupFolder?: string; reportsFolder?: string } = {};
  try {
    device = JSON.parse(localStorage.getItem(OLD_DEVICE) ?? '{}');
  } catch {
    /* unreadable: the defaults */
  }
  const found = await invoke<Places>('places_adopt', {
    vault: localStorage.getItem(OLD_VAULT),
    backups: device.backupFolder || null,
    reports: device.reportsFolder || null,
  });
  return found; // the old keys stay (harmless, and an older version still finds them)
}

/** The folder picker (run by Rust). Returns where things are now, or null if cancelled. */
export async function pickPlace(which: 'vault' | 'reports'): Promise<Places | null> {
  if (!isTauri()) return null;
  return invoke<Places | null>('place_pick', { which });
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
