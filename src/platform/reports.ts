// The Report box's folder and list, for Settings and the "Report saved" toast
// (src-tauri/src/report.rs). Outside Tauri (the browser preview) these do nothing.
import { invoke, isTauri } from '@tauri-apps/api/core';
import { getVersion } from '@tauri-apps/api/app';
import { open } from '@tauri-apps/plugin-dialog';
import { device, setDevice } from '../state/settings.svelte';
import { openFolder } from './native';
import { savedVault } from './vault';

export type ReportPlace = { folder: string; list: string; open: number };

/** Where reports go on this PC, REPORTS.md, and how many are open. */
export async function reportPlace(): Promise<ReportPlace | null> {
  if (!isTauri()) return null;
  return invoke<ReportPlace>('report_place', { folder: device.reportsFolder || null, vault: savedVault() });
}

/** Lets you pick another reports folder (Cancel keeps the current one). */
export async function chooseReportFolder(): Promise<void> {
  if (!isTauri()) return;
  const folder = await open({ directory: true, title: 'Where should reports go?' });
  if (typeof folder === 'string') setDevice({ reportsFolder: folder });
}

export const openReports = (path: string) => openFolder(path); // Explorer opens a file with its own app
export const openReportBox = () => (isTauri() ? invoke('report_open') : Promise.resolve());
export const openCaptureBox = () => (isTauri() ? invoke('capture_open') : Promise.resolve());
export const undoReport = (list: string, head: string) => invoke<number>('report_undo', { list, head });
export const appVersion = () => (isTauri() ? getVersion() : Promise.resolve('dev'));
