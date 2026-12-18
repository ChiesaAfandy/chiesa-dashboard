// The Journal's file-level state, reset in one place (foundation C1.4): setup calls this first, so a
// module switched off and on again (or set up again by the checks) starts clean. The row store
// (parts/rows.ts) and the row ask (parts/rowAsk.svelte.ts) aren't here: they clear themselves as rows
// mount, unmount and take their ask.
import { resetCloseSide } from './closeSide.svelte';
import { resetEvening } from './evening.svelte';
import { resetMonthSide } from './monthSide.svelte';
import { resetSelection } from './parts/selected.svelte';
import { resetWeekSide } from './weekSide.svelte';

export function resetJournal(): void {
  resetCloseSide();
  resetMonthSide();
  resetWeekSide();
  resetEvening();
  resetSelection();
}
