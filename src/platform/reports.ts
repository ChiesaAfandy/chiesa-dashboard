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

// ── The report manager (Tools → Reports) ──
export type ReportFile = { name: string; text: string };

/** In the browser preview: a few reports to try the manager with (kept in memory). */
const SAMPLE: ReportFile[] = [
  { name: 'REPORTS.md', text: `# Reports\n\n_Written by the dashboard._\n\n## 2026-11-19 21.07 · Idea\n- [ ] Maybe have the reports here to see, edit, tick or export them\n![picture 1](shots/2026-11-19_2107-48-1.png)\n_Right-clicked: Settings (settings › body › row) "Report a bug or idea"_\n_On screen: Home, left: tools:settings panel · GS27FA 1920×1080_\n\n## 2026-11-26 19.05 · Bug\n- [ ] this looks really cluttered, and the hover shows the buttons right away\n![picture 1](shots/2026-11-26_1905-39-1.png)\n[▶ video 2](shots/2026-11-26_1905-39-2.mp4)\n_Right-clicked: (rows › wrap › row › text) "Complete Pub Newater QA test"_\n_On screen: full page journal:day · H27G30Q 2560×1440_\n` },
  { name: 'done/2026-11.md', text: `# Finished reports · November 2026\n\n## 2026-11-21 10.02 · Bug\n- [x] The Undo in the toast is hard to read _(done 26 Nov: bold, white on sky)_\n_On screen: Home · GS27FA 1920×1080_\n\n## 2026-11-21 10.02 · Bug\n- [x] A second report in the same minute _(done)_\n` },
];

export async function reportFiles(): Promise<ReportFile[]> {
  if (!isTauri()) return SAMPLE.map((f) => ({ ...f }));
  return invoke<ReportFile[]>('report_files', { folder: device.reportsFolder || null, vault: savedVault() });
}

export async function writeReportFile(name: string, text: string): Promise<void> {
  if (!isTauri()) {
    const file = SAMPLE.find((f) => f.name === name);
    if (file) file.text = text;
    else SAMPLE.push({ name, text });
    return;
  }
  await invoke('report_write', { folder: device.reportsFolder || null, vault: savedVault(), name, text });
}

/** Opens a report's picture or video with its own app. */
export async function openShot(name: string): Promise<void> {
  if (!isTauri()) return;
  await openFolder(await invoke<string>('report_shot', { folder: device.reportsFolder || null, vault: savedVault(), name }));
}
