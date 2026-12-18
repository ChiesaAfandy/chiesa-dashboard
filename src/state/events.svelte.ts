// The event log writer (foundation B2.9, B4.6; spec docs/specs/2026-12-19-dates-and-logs.md rules 2, 3, 6, 8).
// One file per device and month (.dashboard/events/), one line per event, in the one shape of core/rules/events.ts.
// Events wait in memory and are appended at most every 30 s, at once on `hidden`, and when the app quits.
// Before each write the session is checked: a `.dashboard/test-until` time not yet passed marks it `test`.
// A failed write never shows anything and never stops an action: it goes to the error log once (this isn't journal data).
import { isTauri } from '@tauri-apps/api/core';
import { eventLine, eventsPath, sessionFor, testUntilOf, type AppEvent, type How, type Session } from '../core/rules';
import { logError } from '../platform/native';
import type { Storage } from '../platform/storage';
import { deviceName } from '../platform/vault';

const EVERY = 30_000;
const TEST_FILE = '.dashboard/test-until';
let store: Storage | null = null;
let waiting: { at: Date; event: AppEvent }[] = [];
let timer: ReturnType<typeof setTimeout> | null = null;
let failedOnce = false;
const dev = () => !isTauri() || import.meta.env.DEV;

/** Starts the log once the journal folder is open. `storage` is the plain one: no "Not saved" chip. */
export function startEvents(storage: Storage): void {
  store = storage;
}

/** Adds an event; written within 30 s (at once when the window hides). */
export function record(event: AppEvent, now = new Date()): void {
  if (!store) return;
  waiting.push({ at: now, event });
  if (event.event === 'hidden') void flushEvents();
  else if (!timer) timer = setTimeout(() => void flushEvents(), EVERY);
}

/** Rule 6: the test file is read at each write (a test started while the app runs is marked from then on), and each
 *  event is marked by its own time against it. */
async function sessionOf(): Promise<(at: Date) => Session> {
  if (dev()) return () => 'dev';
  const until = testUntilOf(await store!.read(TEST_FILE).catch(() => null));
  return (at) => sessionFor(at, until, false);
}

/** Writes what is waiting (grouped by file, one append each). */
export async function flushEvents(): Promise<void> {
  if (timer) clearTimeout(timer);
  timer = null;
  if (!store || !waiting.length) return;
  const batch = waiting;
  waiting = [];
  const marked = await sessionOf();
  const byFile = new Map<string, string>();
  for (const { at, event } of batch) {
    const path = eventsPath(at, deviceName());
    byFile.set(path, (byFile.get(path) ?? '') + eventLine(at, marked(at), event) + '\n');
  }
  for (const [path, text] of byFile) {
    try {
      await store.append(path, text);
    } catch (error) {
      if (!failedOnce) void logError(`event log not written (${path}): ${String(error)}`);
      failedOnce = true;
    }
  }
}

// How an action was asked for (rule 3). The window's last key or press says `key` or `click`; a door that knows
// better (right-click, Ctrl+K, the pill) says so around its call; nothing recent means the app did it (`auto`).
let lastInput: { how: How; at: number } = { how: 'auto', at: 0 };
let saying: How | null = null;

/** Called by the window's key and press listeners. */
export function noteInput(how: 'key' | 'click'): void {
  lastInput = { how, at: Date.now() };
}

/** Runs `act` as asked for through a door (`right-click`, `ctrl-k`, `pill`): its actions log that `how`. */
export function viaDoor<T>(how: How, act: () => T): T {
  saying = how;
  try {
    return act();
  } finally {
    queueMicrotask(() => (saying = null));
  }
}

/** The `how` for an action starting now. */
export function howNow(): How {
  return saying ?? (Date.now() - lastInput.at < 2000 ? lastInput.how : 'auto');
}
