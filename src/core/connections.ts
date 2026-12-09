// The connections board: how modules help each other without importing
// each other. A module *offers* something by name; another *asks* for it and
// gets `undefined` when the giver is switched off, so it can fall back.
//
//   Journal offers   tasks, noteUnder, editNote
//   Focus asks for   tasks (to pick from), noteUnder ("◷ 25 min focus" under the task)
//   Journal offers   closedDays: the Calendar marks them with a ✓
//   Calendar offers  outsideCalendars: the command list's "Refresh outside calendars"
//
// Dated items (the date spine) and search results also travel between
// modules; they have their own slots in ModuleApi (`dates`, `search`).

import type { FocusTask } from './rules/focus';

export interface Offers {
  /** Things to work on: today's open Top 3 first (`top`), then every open task today (`all`). */
  tasks: { top(): FocusTask[]; all(): FocusTask[] };
  /** Writes a short line under an item (or at the end of that day when it has no id). */
  noteUnder(item: { date: string; id?: string }, text: string, id: string): Promise<void>;
  /** Changes such a line. */
  editNote(item: { date: string; id: string }, text: string): Promise<void>;
  /** Days between two dates (inclusive) that were closed with Close the day. */
  closedDays(from: string, to: string): Promise<string[]>;
  /** The Focus card under the Today card (Focus's widget): open, close, is it open. */
  focusCard: { show(): void; toggle(): void; readonly open: boolean };
  /** The Calendar's outside calendars (1.7.1): how many there are, and fetch them all now. */
  outsideCalendars: { readonly count: number; refresh(): Promise<void>; readonly journalHidden: boolean; toggleJournal(): Promise<void> };
}

export type OfferName = keyof Offers;

/** The board itself: one per app. */
export function createBoard() {
  const offers = new Map<OfferName, unknown>();
  return {
    offer<K extends OfferName>(name: K, impl: Offers[K]): void {
      offers.set(name, impl);
    },
    ask<K extends OfferName>(name: K): Offers[K] | undefined {
      return offers.get(name) as Offers[K] | undefined;
    },
  };
}
