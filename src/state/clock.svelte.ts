// The one place that knows what time it is. Everything time-based (the clock
// face, which day is "today", later: late, reminders) reads `clock.now`.

export const clock = $state({ now: new Date() });

/** Starts ticking. Returns a stop function. */
export function startClock(everyMs = 10_000): () => void {
  const timer = setInterval(() => (clock.now = new Date()), everyMs);
  return () => clearInterval(timer);
}
