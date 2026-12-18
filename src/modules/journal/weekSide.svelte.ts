// What Close the week will do, shared between the book (which fills it) and the card beside it.
export interface WeekSummary {
  week: string;
  toward: number;
  away: number;
  targets: { track: number; behind: number; reached: number };
  open: Array<{ text: string; where: string }>;
  dropped: string[];
  habits: Array<{ text: string; where: string }>;
  actions: Array<{ text: string; where: string }>;
}

export const weekSide = $state({ summary: null as WeekSummary | null });
/** Forgets the last summary (the Journal's reset). */
export const resetWeekSide = () => void (weekSide.summary = null);
