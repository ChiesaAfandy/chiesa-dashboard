// Auto-update (spec docs/specs/2026-12-14-auto-update.md): checks a minute after start and every
// 6 hours (and Settings → Check now); a newer version is downloaded in the background and waits.
// It installs only when Chiesa presses Restart, after a backup (Rust: src-tauri/src/updates.rs).
import { invoke, isTauri } from '@tauri-apps/api/core';
import { logError } from '../platform/native';

// status: what the row shows. 'ready' stays while a later check runs or fails (the installer waits
// downloaded in Rust); 'failed' is a check that failed, 'notInstalled' an update that couldn't install.
export const updates = $state<{ status: 'idle' | 'checking' | 'current' | 'ready' | 'failed' | 'installing' | 'notInstalled'; version: string; error: string }>({ status: 'idle', version: '', error: '' });
let checking = false;

/** What says "Version 1.14.1 is ready · Restart" (boot: a toast). Called once per version. */
let announce: (version: string) => void = () => {};
let announced = '';

export async function checkForUpdates(): Promise<void> {
  if (!isTauri() || checking || updates.status === 'installing') return;
  checking = true;
  const waiting = updates.status === 'ready' || updates.status === 'notInstalled'; // keep its Restart button
  if (!waiting) updates.status = 'checking';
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
    const why = String(error).replace(/^Error: /, '');
    if (!waiting) {
      updates.status = 'failed';
      updates.error = why;
    }
    void logError(`Update check failed: ${why}`);
  } finally {
    checking = false;
  }
}

/** Restart to update: `before` makes the backup and writes the logs; then the installer runs. */
export async function installUpdate(before: () => Promise<void>): Promise<void> {
  if ((updates.status !== 'ready' && updates.status !== 'notInstalled') || checking) return;
  updates.status = 'installing';
  try {
    await before();
    await invoke('update_install'); // Windows closes the app here; the installer starts it again
  } catch (error) {
    updates.status = 'notInstalled'; // Rust keeps the download, so Restart can be tried again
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
