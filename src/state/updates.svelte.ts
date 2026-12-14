// Auto-update (spec docs/specs/2026-12-14-auto-update.md): checks a minute after start and every
// 6 hours (and Settings → Check now); a newer version is downloaded in the background and waits.
// It installs only when Chiesa presses Restart, after a backup (Rust: src-tauri/src/updates.rs).
import { invoke, isTauri } from '@tauri-apps/api/core';
import { logError } from '../platform/native';

export const updates = $state<{ status: 'idle' | 'checking' | 'current' | 'ready' | 'failed' | 'installing'; version: string; error: string }>({ status: 'idle', version: '', error: '' });

/** What says "Version 1.14.1 is ready · Restart" (boot: a toast). Called once per version. */
let announce: (version: string) => void = () => {};
let announced = '';

export async function checkForUpdates(): Promise<void> {
  if (!isTauri() || updates.status === 'checking' || updates.status === 'installing') return;
  updates.status = 'checking';
  try {
    const version = await invoke<string | null>('update_check');
    if (version) {
      updates.version = version;
      updates.status = 'ready';
      if (announced !== version) announce(version);
      announced = version;
    } else updates.status = 'current';
    updates.error = '';
  } catch (error) {
    updates.status = 'failed';
    updates.error = String(error).replace(/^Error: /, '');
    void logError(`Update check failed: ${updates.error}`);
  }
}

/** Restart to update: `before` makes the backup and writes the logs; then the installer runs. */
export async function installUpdate(before: () => Promise<void>): Promise<void> {
  if (updates.status !== 'ready') return;
  updates.status = 'installing';
  try {
    await before();
    await invoke('update_install'); // Windows closes the app here; the installer starts it again
  } catch (error) {
    updates.status = 'failed';
    updates.error = String(error).replace(/^Error: /, '');
    void logError(`Update install failed: ${updates.error}`);
  }
}

const SIX_HOURS = 6 * 60 * 60 * 1000;
let started = false;
export function startUpdateChecks(onReady: (version: string) => void): void {
  announce = onReady;
  if (started || !isTauri()) return;
  started = true;
  setTimeout(() => void checkForUpdates(), 60_000); // a minute in, so the start stays quick
  setInterval(() => void checkForUpdates(), SIX_HOURS);
}
