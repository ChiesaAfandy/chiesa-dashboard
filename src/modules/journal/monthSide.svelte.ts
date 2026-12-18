// What Start the month will do, shared between the book (which fills it) and the card beside it.
export interface MonthSummary {
  month: string;
  last: string;
  targets: { reached: number; carried: number; dropped: number };
  toMonth: string[];
  later: Array<{ text: string; where: string }>;
  dropped: string[];
  days: Array<{ text: string; date: string }>;
  focus: string;
  newTargets: number;
  paused: string[];
  /** Repeating task times written into the month (1.4.0). */
  repeats: number;
}

export const monthSide = $state({ summary: null as MonthSummary | null });
/** Forgets the last summary (the Journal's reset). */
export const resetMonthSide = () => void (monthSide.summary = null);
