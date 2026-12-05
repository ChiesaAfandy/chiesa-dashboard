// The day on a time line (Figma "Timeline" tab and the quick view's "Rest of
// today"): every line with a time — events at their time, notes, moods and
// done tasks at the time they were written (@hh.mm) — plus "now", the evening
// ritual and lights out. Times after midnight sort after the evening, because
// the journal day runs until 04:00.

import { LOG, TOP3 } from '../../../core/format/day';
import { sectionEntries, type Doc } from '../../../core/format/doc';
import type { Entry } from '../../../core/model';
import { minutesOf, type DayClock } from '../../../core/rules/time';

export type TimelineKind = 'event' | 'note' | 'mood' | 'done' | 'moved' | 'now' | 'ritual' | 'lights' | 'reminder' | 'end';

export interface TimelineItem {
  time: string;
  kind: TimelineKind;
  text: string;
  entry?: Entry;
  /** "in 15 min" on the next event. */
  soon?: string;
  /** The lines written under it (shown on the full page). */
  children?: Entry[];
  past: boolean;
  /** Its time has passed but it stays in "Rest of today": an open task not ticked yet, or a range still going on (1.5.8, 1.6.0). */
  waiting?: boolean;
}

/** Minutes on the journal day's own scale (01.30 comes after 23.30). */
export function dayMinutes(time: string, clock: DayClock): number {
  const minutes = minutesOf(time);
  return minutes < minutesOf(clock.dayStartsAt) ? minutes + 24 * 60 : minutes;
}

const dotted = (time: string) => time.replace(':', '.');

export function buildTimeline(doc: Doc | undefined, now: Date, clock: DayClock, options: { from?: 'now'; closed?: boolean } = {}): TimelineItem[] {
  const nowTime = `${String(now.getHours()).padStart(2, '0')}.${String(now.getMinutes()).padStart(2, '0')}`;
  const nowMinutes = dayMinutes(nowTime, clock);
  const items: TimelineItem[] = [];
  const every = doc ? [...sectionEntries(doc, TOP3), ...sectionEntries(doc, LOG)].map((e) => e.entry) : [];
  const childrenOf = new Map<Entry, Entry[]>();
  let parent: Entry | undefined;
  for (const e of every) { if (e.indent === 0) parent = e; else if (parent) childrenOf.set(parent, [...(childrenOf.get(parent) ?? []), e]); }
  const entries = every.filter((e) => e.indent === 0);

  for (const entry of entries) {
    // Anything with a time sits at that time: events, and tasks with a time (open or done; 1.2.0).
    if ((entry.mark === 'event' || (entry.mark === 'task' && (entry.state === 'open' || entry.state === 'done'))) && entry.time) items.push({ time: entry.time, kind: 'event', text: entry.text, entry, children: childrenOf.get(entry), past: false });
    else if (entry.loggedAt) {
      const kind: TimelineKind | null =
        entry.mark === 'note' ? 'note' : entry.mark === 'mood' ? 'mood' : entry.mark === 'task' && entry.state === 'done' ? 'done' : entry.mark === 'task' && entry.state === 'moved' ? 'moved' : null;
      if (kind) items.push({ time: entry.loggedAt, kind, text: entry.text, entry, past: false });
    }
  }
  items.push({ time: nowTime, kind: 'now', text: 'now', past: false });
  if (!options.closed) items.push({ time: dotted(clock.closeFrom), kind: 'ritual', text: 'Close the day', past: false });
  items.push({ time: dotted(clock.lightsOut), kind: 'lights', text: 'Lights out', past: false });

  // A range going on now (1.6.0, the Timeline as a schedule): its start above now, a quiet "ends" row below.
  for (const item of [...items]) {
    const end = item.entry?.endTime;
    if (item.kind === 'event' && end && item.entry?.state !== 'done' && dayMinutes(item.time, clock) <= nowMinutes && dayMinutes(end, clock) > nowMinutes)
      items.push({ time: end, kind: 'end', text: item.text, entry: item.entry, past: false });
  }
  const order: Record<TimelineKind, number> = { now: 0, event: 1, end: 1, ritual: 2, done: 3, note: 3, mood: 3, moved: 3, lights: 4, reminder: 1 };
  items.sort((a, b) => dayMinutes(a.time, clock) - dayMinutes(b.time, clock) || order[a.kind] - order[b.kind]);
  for (const item of items) {
    item.past = item.kind !== 'now' && dayMinutes(item.time, clock) < nowMinutes;
    // Rule (5 Dec): an open task stays on the timeline until it's ticked, moved or dropped; its time passing doesn't hide it.
    if (item.past && item.kind === 'event' && item.entry?.state !== 'done' && (item.entry?.mark === 'task' || (item.entry?.endTime && dayMinutes(item.entry.endTime, clock) > nowMinutes))) item.waiting = true;
  }

  const next = items.find((i) => i.kind === 'event' && !i.past);
  if (next) {
    const wait = dayMinutes(next.time, clock) - nowMinutes;
    next.soon = wait === 0 ? 'now' : wait < 60 ? `in ${wait} min` : `in ${Math.floor(wait / 60)} h${wait % 60 ? ` ${wait % 60} min` : ''}`;
  }
  return options.from === 'now' ? items.filter((i) => !i.past || i.waiting) : items;
}

// ---- The Timeline page, split at now (decided 28 Nov, report 22.23 / 22.25, option C) ----
// Above now: what's still coming, at its real time (events and timed tasks, Close the day, Lights out).
// The day so far: a compact log, grouped by part of the day, in time order (flipped 29 Nov: past on top,
// then now, then what's still to come), with the lines
// written under a line kept under it. A time is shown once per run of lines written in the same minute,
// so an evening of typing reads as one block instead of four "10.20 PM"s.

export interface StoryLine {
  entry: Entry;
  /** The time shown on the left ('' = same as the line above). */
  time: string;
  /** What the time means: when it happens (events) or when it was written or ticked. */
  at: 'happens' | 'written';
  children: Entry[];
}
export interface StoryGroup {
  name: 'Night' | 'Evening' | 'Afternoon' | 'Morning' | 'No time';
  lines: StoryLine[];
}

const PART = (minutes: number): StoryGroup['name'] =>
  minutes >= 21 * 60 || minutes < 4 * 60 ? 'Night' : minutes >= 17 * 60 ? 'Evening' : minutes >= 12 * 60 ? 'Afternoon' : 'Morning';

/** `reminders`: today's reminder times not ticked yet (Routines), shown in Still to come (1.2.9). */
/** `rituals`: Close the week and Start the month when due today (1.4.0): in Still to come even when their time has passed. */
export function dayStory(doc: Doc | undefined, now: Date, clock: DayClock, options: { today: boolean; closed?: boolean; reminders?: Array<{ time: string; text: string }>; rituals?: Array<{ time: string; text: string }> }) {
  const all = doc ? buildTimeline(doc, now, clock, { closed: options.closed }) : [];
  const nowTime = `${String(now.getHours()).padStart(2, '0')}.${String(now.getMinutes()).padStart(2, '0')}`;
  const nowM = dayMinutes(nowTime, clock);
  const coming = options.today ? all.filter((i) => !i.past && i.kind !== 'now' && i.kind !== 'done' && i.kind !== 'note' && i.kind !== 'mood' && i.kind !== 'moved' && i.entry?.state !== 'done') : [];
  if (options.today && options.reminders?.length) {
    for (const r of options.reminders) if (dayMinutes(r.time, clock) >= nowM) coming.push({ time: r.time, kind: 'reminder', text: r.text, past: false });
    coming.sort((a, b) => dayMinutes(a.time, clock) - dayMinutes(b.time, clock));
  }
  if (options.today && options.rituals?.length) {
    for (const r of options.rituals) coming.push({ time: dayMinutes(r.time, clock) < nowM ? nowTime : r.time, kind: 'ritual', text: r.text, past: false });
    coming.sort((a, b) => dayMinutes(a.time, clock) - dayMinutes(b.time, clock));
  }
  // Open tasks without a time: still to come, just not at an hour (report 28 Nov 22.51). Priorities first, by rank.
  const anytime = options.today && doc
    ? [...sectionEntries(doc, TOP3), ...sectionEntries(doc, LOG)].map((e) => e.entry)
        .filter((e) => e.indent === 0 && e.mark === 'task' && e.state === 'open' && !e.time)
        .map((e, i) => ({ e, i })).sort((a, b) => (a.e.top ? (a.e.rank ?? 50) : 99) - (b.e.top ? (b.e.rank ?? 50) : 99) || a.i - b.i).map(({ e }) => e)
    : [];

  // The log: top-level lines with their children, each placed by its time.
  const rows = doc ? [...sectionEntries(doc, TOP3), ...sectionEntries(doc, LOG)].map((e) => e.entry) : [];
  const placed: Array<{ entry: Entry; minutes: number | null; time: string; at: StoryLine['at']; children: Entry[] }> = [];
  for (const entry of rows) {
    if (entry.indent > 0) { placed.at(-1)?.children.push(entry); continue; }
    const timed = (entry.mark === 'event' || entry.mark === 'task') && entry.time;
    // A line with a When sits at its time, ticked or not (1.6.0); untimed open tasks stay in Anytime.
    const shown = entry.mark === 'event' || entry.mark === 'note' || entry.mark === 'mood' || (entry.mark === 'task' && (entry.state === 'done' || entry.state === 'moved'));
    if (!shown && !(timed && (entry.state === 'done' || entry.state === 'open'))) { placed.push({ entry, minutes: -1, time: '', at: 'written', children: [] }); continue; }
    const time = timed ? entry.time! : entry.loggedAt ?? '';
    const minutes = time ? dayMinutes(time, clock) : null;
    // Today, a line that happens later belongs above now, not in the log.
    if (options.today && timed && entry.state !== 'done' && minutes !== null && minutes >= nowM) { placed.push({ entry, minutes: -1, time: '', at: 'happens', children: [] }); continue; }
    placed.push({ entry, minutes, time, at: timed ? 'happens' : 'written', children: [] });
  }
  // In time order, morning first (29 Nov: the page reads as a record, top to bottom; untimed lines last).
  const log = placed.filter((p) => p.minutes !== -1).sort((a, b) => (a.minutes ?? 1e9) - (b.minutes ?? 1e9));
  const groups: StoryGroup[] = [];
  let last = '';
  for (const p of log) {
    const name = p.minutes === null ? 'No time' : PART(p.minutes % (24 * 60));
    let group = groups.at(-1);
    if (!group || group.name !== name) { groups.push((group = { name, lines: [] })); last = ''; }
    group.lines.push({ entry: p.entry, time: p.time === last ? '' : p.time, at: p.at, children: p.children });
    last = p.time;
  }
  return { coming, anytime, groups, now: nowTime };
}
