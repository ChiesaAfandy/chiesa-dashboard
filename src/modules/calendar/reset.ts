// The Calendar's file-level state, reset in one place (foundation C1.4): setup calls this first, so a
// module switched off and on again (or set up again by the checks) starts clean. The outside calendars'
// list is reloaded from disk by setup; nothing the Calendar wrote is touched.
import { resetCalendarFiles } from './files';
import { resetCalendarNext } from './next.svelte';
import { resetOutside } from './outside/feeds.svelte';
import { resetBrowserCalendars } from './outside/native';

export function resetCalendar(): void {
  resetCalendarFiles();
  resetCalendarNext();
  resetOutside();
  resetBrowserCalendars();
}
