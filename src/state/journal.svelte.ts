// The journal on screen (foundation B2.1, B2.6): where the files are read and written, opening today,
// reloading what a change touched, reloading everything after a restore. A service: the modules' jobs
// run through state/modules, and today's dated items come through the PageContext handed over there.
import { withoutCopies } from '../core/rules/copies';
import { isClosed } from '../core/format/day';
import { monthPlace, placeOfPath } from '../core/places';
import { journalDate } from '../core/rules/time';
import type { Storage } from '../platform/storage';
import { clock } from './clock.svelte';
import { context, runJobs } from './modules.svelte';
import { backupToday, guarded, retryable, retryUnsaved } from './safety.svelte';
import { settings } from './settings.svelte';
import { loadDay, loadPage, vault } from './vault.svelte';

let storage: Storage;
/** The same storage without the "Not saved" guard (retries, the view log). */
let plain: Storage;

/** The journal's files, behind the "Not saved" guard (every read and write but retries and the view log). */
export const files = (): Storage => storage;
/** The same files without the guard. */
export const plainFiles = (): Storage => plain;

/** Starts on the chosen journal folder: failed writes are kept and tried again every 30 s (the red "Not saved" chip). */
export function useStorage(chosen: Storage): void {
  storage = guarded(chosen);
  plain = chosen;
  setInterval(() => {
    if (retryable()) void retryUnsaved(chosen);
  }, 30_000);
}

/**
 * The modules' background jobs (Journal: today's file, the evening state,
 * the close-the-day pop-up), then today's dated items for the clock ring,
 * next-up and reminders.
 */
export async function runBackground(): Promise<void> {
  await runJobs();
  // Outside calendars' events too (the clock ring draws those shown on Home); reminders skip them unless
  // Settings → Calendar → Remind me is on (1.8.0); a journal copy of one shows once (core/rules/copies).
  const ctx = context();
  if (vault.today && ctx) vault.items = withoutCopies(await ctx.between(vault.today, vault.today, { outside: true }).catch(() => []));
}

/** After a command: reload the journal files it touched that are on screen. */
export async function changed(paths: string[]): Promise<void> {
  let any = false;
  for (const path of paths) {
    const place = placeOfPath(path);
    if (!place) continue;
    any = true;
    if (vault.days[place] || place === vault.today) await loadDay(storage, place);
    else if (vault.pages[place]) await loadPage(storage, place);
  }
  if (any) {
    vault.version++;
    await runBackground();
  }
}

/** Reads every day and page on screen again (after a restore), then refreshes like any change. */
export async function reloadVault(): Promise<void> {
  for (const date of Object.keys(vault.days)) await loadDay(storage, date);
  for (const place of Object.keys(vault.pages)) await loadPage(storage, place);
  vault.version++;
  await runBackground();
}

/** Turns to the new day and loads it. Runs again when the day turns (04:00). (The Journal writes the day file.) */
export async function openToday(): Promise<void> {
  const today = journalDate(clock.now, settings.clock, (date) => Boolean(vault.days[date] && isClosed(vault.days[date])));
  if (today === vault.today) return;
  await loadDay(storage, today);
  await loadPage(storage, monthPlace(today.slice(0, 7))).catch(() => {});
  vault.today = today;
  await runBackground();
  void backupToday(today); // once a day: does nothing when today's zip exists
}
