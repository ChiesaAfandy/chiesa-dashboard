// The Rust side of outside calendars (src-tauri/src/calendars.rs). In a plain
// browser (npm run dev, the checks) there is no Rust: two made-up calendars
// stand in (sample.ts), so every screen has something to show.

import { invoke, isTauri } from '@tauri-apps/api/core';
import { sampleCalendars, sampleCopy } from './sample';

export interface Copy {
  text?: string | null;
  /** When it was fetched (ms). */
  at?: number | null;
  /** Why the last fetch failed (the copy is the last good one). */
  error?: string | null;
}

let browserList: string | null = null;
const forgotten = new Set<string>();
/** The browser stand-in lives for one run, like the app's memory: the module's reset starts it again. */
export function resetBrowserCalendars(): void {
  browserList = null;
  forgotten.clear();
}

export const native = {
  list: (): Promise<string> => (isTauri() ? invoke<string>('calendars_list') : Promise.resolve(browserList ?? JSON.stringify(sampleCalendars()))),
  save: async (json: string): Promise<void> => {
    if (isTauri()) await invoke('calendars_save', { json });
    else browserList = json;
  },
  setLink: async (id: string, url: string): Promise<void> => {
    if (isTauri()) await invoke('calendar_set_link', { id, url });
    else if (/^http:\/\//.test(url.trim())) throw new Error("Use the https:// link: a plain http:// link would send your calendar's secret address unencrypted");
    else if (!/^(https|webcal):\/\//.test(url.trim())) throw new Error("That isn't a calendar link: it should start with https:// or webcal://");
  },
  forget: async (id: string): Promise<void> => {
    if (isTauri()) await invoke('calendar_forget', { id });
    else forgotten.add(id);
  },
  cached: (id: string): Promise<Copy> => (isTauri() ? invoke<Copy>('calendar_cached', { id }) : Promise.resolve(forgotten.has(id) ? {} : sampleCopy(id))),
  fetch: (id: string): Promise<Copy> => (isTauri() ? invoke<Copy>('calendar_fetch', { id }) : Promise.resolve(forgotten.has(id) ? {} : sampleCopy(id))),
};
