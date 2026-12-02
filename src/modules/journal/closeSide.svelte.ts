// What Close the day will do, shared between the book (which fills it) and the card beside it.
import type { Mood } from '../../core/model';

export interface CloseSummary {
  date: string;
  tomorrow: string;
  mood?: Mood;
  /** Lines written in On my mind. */
  thoughts: number;
  toTomorrow: Array<{ text: string; moved: number }>;
  toLater: string[];
  dropped: string[];
  /** Open lines ticked done in the ritual. */
  doneNow: string[];
  tomorrowCount: number;
  priorities: number;
  first: { time: string; text: string } | null;
}

export const closeSide = $state({ summary: null as CloseSummary | null });
