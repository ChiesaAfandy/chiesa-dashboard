// Reminders while the app runs (Figma "Home · reminder, class in 15
// minutes" and "· snoozed"): checks every 15 s; a due event shows the card
// top right and a Windows notification. Snooze 5 min hides it and brings it
// back. The close-the-day time sends one notification too.

import { isClosed, log, top3 } from '../core/format/day';
import { dueNow, inWords, startOf, type Due } from '../core/rules/reminders';
import { notify } from '../platform/native';
import { journal } from './journal.svelte';
import { settings, tagOf } from './settings.svelte';

export const SNOOZE_MINUTES = 5;

export const reminders = $state({
  /** The card on screen. */
  card: null as Due | null,
  /** Snoozed: key → when it comes back (ms), and the line, for the chip. */
  snoozed: {} as Record<string, { until: number; due: Due }>,
});

const firedKey = (date: string) => `reminded:${date}`;
function fired(date: string): Set<string> {
  try {
    return new Set(JSON.parse(localStorage.getItem(firedKey(date)) ?? '[]'));
  } catch {
    return new Set();
  }
}
function remember(date: string, key: string) {
  const set = fired(date);
  set.add(key);
  try {
    localStorage.setItem(firedKey(date), JSON.stringify([...set]));
  } catch {
    // Worst case it reminds once more after a restart.
  }
}

function show(due: Due, now: number) {
  reminders.card = due;
  const tag = tagOf(due.entry.tag)?.short ?? '';
  void notify(`${due.entry.text} · ${inWords(due.starts - now)}`, [due.entry.time, tag].filter(Boolean).join(' · '));
}

export function checkReminders(now = Date.now()): void {
  const date = journal.today;
  const doc = journal.days[date];
  if (!date || !doc) return;
  const entries = [...top3(doc), ...log(doc)].map((e) => e.entry);

  // Snoozed ones coming back.
  for (const [key, { until, due }] of Object.entries(reminders.snoozed)) {
    if (now >= until) {
      delete reminders.snoozed[key];
      if (now < due.starts + 10 * 60_000) show(due, now);
    }
  }
  for (const due of dueNow(date, entries, now, settings.reminders.before, settings.clock, fired(date))) {
    remember(date, due.key);
    show(due, now);
  }
  // The card goes away by itself 10 minutes after the start.
  if (reminders.card && now > reminders.card.starts + 10 * 60_000) reminders.card = null;

  // Close the day: one notification at the time, if the day is still open.
  const closeKey = `${date}:close`;
  if (settings.reminders.closeDay && !isClosed(doc) && !fired(date).has(closeKey) && now >= startOf(date, settings.clock.closeFrom, settings.clock)) {
    remember(date, closeKey);
    // Opened after "late" (01:00)? The red dock says it already; no pop-up then.
    if (now < startOf(date, settings.clock.lateAfter, settings.clock)) {
      const open = entries.filter((e) => e.mark === 'task' && e.state === 'open' && e.indent === 0).length;
      void notify('Close the day', `${open} open · about 2 min`);
    }
  }
}

export function snooze(): void {
  const due = reminders.card;
  if (!due) return;
  reminders.snoozed[due.key] = { until: Date.now() + SNOOZE_MINUTES * 60_000, due };
  reminders.card = null;
}

export function dismissReminder(): void {
  reminders.card = null;
}

/** Snoozed info for the next-up chip: "snoozed · back 18:55". */
export function snoozedFor(text: string): number | undefined {
  return Object.values(reminders.snoozed).find((s) => s.due.entry.text === text)?.until;
}

let timer: ReturnType<typeof setInterval> | undefined;
export function startReminders(): void {
  clearInterval(timer);
  checkReminders();
  timer = setInterval(() => checkReminders(), 15_000);
}
