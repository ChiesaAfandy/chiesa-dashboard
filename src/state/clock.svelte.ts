// The one place that knows what time it is. Everything time-based (the clock
// face, which day is "today", later: late, reminders) reads `clock.now`.

// `now` moves every 10 s (and on the minute); `second` every second, only
// for the clock face's seconds, so nothing else redraws every second.
export const clock = $state({ now: new Date(), second: new Date().getSeconds() });

/** Starts ticking. Returns a stop function. */
export function startClock(everyMs = 10_000): () => void {
  let last = Date.now();
  const timer = setInterval(() => {
    const now = new Date();
    clock.second = now.getSeconds();
    if (now.getTime() - last >= everyMs || now.getSeconds() === 0) {
      clock.now = now;
      last = now.getTime();
    }
  }, 1000);
  return () => clearInterval(timer);
}
