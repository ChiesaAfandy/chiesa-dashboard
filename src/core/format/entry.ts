// One Markdown line ⇄ one Entry.
//
//   - [ ] Buy vitamins #me ^k3f9x2            task
//   - [ ] * Pay rent ^a1b2c3                  a priority (it keeps its place in the log)
//   - [ ] *2 Pay rent ^a1b2c3                 a priority with its rank (1.2.0)
//   - [ ] 07.00–09.00 Japanese class ^j4p   a task with a time (1.2.0)
//   - [x] Pay the deposit #wo @16.10 ^p81mzq  done, with the time it was finished
//   - [>] Reimbursement → [[2026-11-18]] ^t5  moved to another day
//   - (o) 19.00 Kelas #me remind:15m ^e19abc  event
//   - (x) 19.00 Kelas #me ^e19abc              an event that happened (ticked, report 27 Nov)
//   - Phaser fits the game #fx @14.05 ^n4kq0z note (a plain bullet)
//   - = Tired but okay @17.40 ^d0m3w1         mood
//   - Water the plants rhythm:daily #me ^r-water  a routine (Routines.md)
//     - ◷ 25 min focus 18.20–18.45            focus line under its task

import type { Entry, State } from '../model';

const STATE_OF: Record<string, State> = {
  ' ': 'open',
  x: 'done',
  X: 'done',
  '>': 'moved',
  '<': 'scheduled',
  '-': 'cancelled',
};
const BOX_OF: Record<State, string> = {
  open: '[ ]',
  done: '[x]',
  moved: '[>]',
  scheduled: '[<]',
  cancelled: '[-]',
};

const TIME = String.raw`\d{1,2}[.:]\d{2}`;

/** "19:00" → "19.00" (the app always writes a dot). */
function dotted(time: string): string {
  return time.replace(':', '.');
}

/** A time (or a range) at the front: "07.00" or "07.00–09.00". */
function takeTime(entry: Entry, rest: string): string {
  const time = new RegExp(`^(${TIME})(?:[–-](${TIME}))?(?: |$)`).exec(rest);
  if (!time) return rest;
  entry.time = dotted(time[1]);
  if (time[2]) entry.endTime = dotted(time[2]);
  return rest.slice(time[0].length);
}

/** Reads one line. Returns null when the line is not a list item. */
export function parseEntry(raw: string): Entry | null {
  const item = /^(\s*)-\s+(.*)$/.exec(raw) ?? /^(\s*)-()$/.exec(raw);
  if (!item) return null;

  const entry: Entry = { mark: 'note', state: 'open', text: '', indent: item[1].length };
  let rest = item[2];

  // 1. The mark at the front.
  const box = /^\[(.)\](?: |$)/.exec(rest);
  if (box && box[1] in STATE_OF) {
    entry.mark = 'task';
    entry.state = STATE_OF[box[1]];
    rest = rest.slice(box[0].length);
    const star = /^\*(\d{1,2})?(?: |$)/.exec(rest);
    if (star) {
      entry.top = true;
      if (star[1]) entry.rank = Number(star[1]);
      rest = rest.slice(star[0].length);
    }
    rest = takeTime(entry, rest); // a timed task (1.2.0): "- [ ] 07.00 Japanese class"
  } else if (/^\([oxX]\)(?: |$)/.test(rest)) {
    entry.mark = 'event';
    entry.state = /^\([xX]\)/.test(rest) ? 'done' : 'open';
    rest = takeTime(entry, rest.slice(4));
  } else if (/^=(?: |$)/.test(rest)) {
    entry.mark = 'mood';
    rest = rest.slice(2);
  } else if (/^◷(?: |$)/.test(rest)) {
    entry.mark = 'focus';
    rest = rest.slice(2);
  }

  // 2. The small extras at the end, in any order. Peel them off one at a time.
  for (;;) {
    let found: RegExpExecArray | null;
    if (!entry.id && (found = /(?:^|\s)\^([A-Za-z0-9-]+)$/.exec(rest))) {
      entry.id = found[1];
    } else if (!entry.loggedAt && (found = new RegExp(`(?:^|\\s)@(${TIME})$`).exec(rest))) {
      entry.loggedAt = dotted(found[1]);
    } else if (entry.remind === undefined && (found = /(?:^|\s)remind:(\d+)m?$/.exec(rest))) {
      entry.remind = Number(found[1]);
    } else if (entry.moved === undefined && (found = /(?:^|\s)moved:(\d+)$/.exec(rest))) {
      entry.moved = Number(found[1]);
    } else if (!entry.link && (found = /(?:^|\s)→ \[\[([^\]]+)\]\]$/.exec(rest))) {
      entry.link = found[1];
    } else if (!entry.from && (found = /(?:^|\s)from:\[\[([^\]]+)\]\]$/.exec(rest))) {
      entry.from = found[1];
    } else if (!entry.archivedAt && (found = /(?:^|\s)archived:(\S+)$/.exec(rest))) {
      entry.archivedAt = found[1];
    } else if (!entry.rhythm && (found = /(?:^|\s)rhythm:(\S+)$/.exec(rest))) {
      entry.rhythm = found[1].toLowerCase();
    } else if (!entry.tag && (found = /(?:^|\s)#([\p{L}\p{N}_-]+)$/u.exec(rest))) {
      entry.tag = found[1].toLowerCase();
    } else {
      break;
    }
    rest = rest.slice(0, found.index);
  }

  entry.text = rest.trim();
  return entry;
}

/** Writes one entry as a line, always in the same order. */
export function formatEntry(entry: Entry): string {
  const parts: string[] = [];
  if (entry.mark === 'task') parts.push(BOX_OF[entry.state]);
  if (entry.mark === 'task' && entry.top) parts.push(entry.rank ? `*${entry.rank}` : '*');
  if (entry.mark === 'event') parts.push(entry.state === 'done' ? '(x)' : '(o)');
  if (entry.mark === 'mood') parts.push('=');
  if (entry.mark === 'focus') parts.push('◷');
  if (entry.time) parts.push(entry.endTime ? `${entry.time}–${entry.endTime}` : entry.time);
  if (entry.text) parts.push(entry.text.replace(/\s*\n\s*/g, ' ')); // one line is one line, always
  if (entry.rhythm) parts.push(`rhythm:${entry.rhythm}`);
  if (entry.tag) parts.push(`#${entry.tag}`);
  if (entry.remind !== undefined) parts.push(`remind:${entry.remind}m`);
  if (entry.moved !== undefined) parts.push(`moved:${entry.moved}`);
  if (entry.link) parts.push(`→ [[${entry.link}]]`);
  if (entry.from) parts.push(`from:[[${entry.from}]]`);
  if (entry.archivedAt) parts.push(`archived:${entry.archivedAt}`);
  if (entry.loggedAt) parts.push(`@${entry.loggedAt}`);
  if (entry.id) parts.push(`^${entry.id}`); // Obsidian needs the id to be last
  return `${' '.repeat(entry.indent)}- ${parts.join(' ')}`;
}
