// Which monitor the dashboard fills (src-tauri/src/placement.rs): it lives on the
// side monitor; the Monitor key, the tray, the command list or Ctrl+Alt+M bring it
// to the main monitor to type in comfort, and back. Rust owns it and tells the page.

import { invoke, isTauri } from '@tauri-apps/api/core';
import { listen } from '@tauri-apps/api/event';
import { ui } from './ui.svelte';

export async function toggleMonitor(): Promise<void> {
  if (isTauri()) ui.onMain = await invoke<boolean>('toggle_monitor');
  else ui.onMain = !ui.onMain; // the browser preview: only the key changes
}

export async function startPlacement(): Promise<void> {
  if (!isTauri()) {
    ui.monitors = 2; // the browser preview shows the key, as on Chiesa's two monitors
    return;
  }
  ui.monitors = await invoke<number>('monitor_count');
  void listen<boolean>('placement-changed', ({ payload }) => (ui.onMain = payload));
  // A monitor plugged in or out: check again now and then (cheap).
  setInterval(() => void invoke<number>('monitor_count').then((n) => (ui.monitors = n)), 10_000);
}
