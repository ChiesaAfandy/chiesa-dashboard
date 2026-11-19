// The pill's priority table (docs/02 §7, docs/09 E14): the lowest rank is shown.
// One place, so modules never invent numbers that fight. A new module picks the
// row it belongs to, or a new row is added here with Chiesa's OK.
export const RANK = {
  /** an event within the hour ("21.30 … · in 21 min") */
  eventSoon: 10,
  /** Close the day is ready, or late */
  closeDay: 20,
  /** an event within 3 hours */
  eventToday: 25,
  /** the first open Top 3 task ("Next: … · start Focus") */
  nextTask: 30,
  /** an event later today */
  eventLater: 35,
  /** the first thing in the coming week (Calendar) */
  comingWeek: 80,
  /** "Nothing else today · rest well" */
  quiet: 90,
  /** no module suggests anything */
  allClear: 99,
} as const;

/** Little reminders may show over anything ranked after this (never over events or Close the day). */
export const NUDGE_ABOVE = RANK.eventLater;
