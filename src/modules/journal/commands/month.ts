// Month start, "Start December" (the method's monthly migration; 1.2.6 as a Book spread, R9 §9).
// One command, so one Undo takes it all back. It can run in the last days of the month before
// (the method: set the new month up at the end of the old one): then everything lands in the new
// month as if it had started.
//   1 Last month: its targets → reached · carry · drop; its open tasks → carry · a later month · Someday · drop
//     Someday ideas waiting 3+ months ("Still wanted?") → keep · plan for the month · let go
//   2 Future log: this month's items → this month · its target · a day · not yet (next month)
//   3 This month: the focus (one of the intentions), new targets, routines to pause

import { writeRepeats } from './routine';
import { entryLine, putInSection, setMeta, takeEntry, updateEntry } from '../../../core/format/doc';
import { parseDraft } from '../../../core/format/draft';
import { newId } from '../../../core/format/ids';
import { PAUSED, TARGETS, editPlace, monthPlace } from '../../../core/places';
import { fileTime, isoDate, nextMonth } from '../../../core/rules/time';
import { moveLine } from '../../../core/commands/move';
import type { Command } from '../../../core/commands/registry';
import { tracked } from '../../../core/commands/track';
import { setPick } from '../../../core/format/onMonth';

/** carry = into the new month · "2027-01" = a later month (the Future log) · someday · drop. */
export type CarryChoice = 'carry' | 'someday' | 'drop' | string;
/** "month" = this month's list, "target" = one of its targets, "next" = not yet, or a day "2026-12-04". */
export type FutureChoice = 'month' | 'target' | 'next' | string;
export type TargetChoice = 'reached' | 'carry' | 'drop';

export interface MonthStartParams {
  month: string;
  /** Open tasks of last month's plan, by id. */
  carry: Record<string, CarryChoice>;
  /** Last month's open targets, by id. */
  targets?: Record<string, TargetChoice>;
  /** This month's Future items, by id. */
  future: Record<string, FutureChoice>;
  /** Someday ideas waiting 3+ months ("Still wanted?"): keep (rewritten, waits again) · plan (into the month) · letgo. */
  someday?: Record<string, 'keep' | 'plan' | 'letgo'>;
  /** Routines to pause. */
  pause: string[];
  /** Routines whose rhythm changes: id → "daily", "4w", "mon,wed,fri"… */
  rhythms?: Record<string, string>;
  /** The month's focus: one of the intentions. */
  focus?: string;
  /** New targets written in the ritual. */
  newTargets?: string[];
  /** The month's repeating tasks as placed in the ritual (1.4.0): each time on a day, or the month's list (date null). Skipped ones are left out. */
  repeats?: Array<{ id: string; text: string; tag?: string; key: string; date: string | null; month: string }>;
  /** Older name of `focus` (before 1.2.6). */
  intention?: string;
}

/** The month before, "2026-12" → "2026-11". */
export function previousMonth(month: string): string {
  const [y, m] = month.split('-').map(Number);
  return m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, '0')}`;
}

const isMonth = (s: string) => /^\d{4}-\d{2}$/.test(s);

const start: Command<MonthStartParams> = {
  name: 'month.start',
  title: 'Start the month',
  async run(ctx, params) {
    const { month } = params;
    const place = monthPlace(month);
    const last = monthPlace(previousMonth(month));
    const today = ctx.today();
    // Started early (in the last days of the month before): moves land as if the month had begun.
    const asOf = today < `${month}-01` ? `${month}-01` : today;

    const undo = await tracked(ctx, async (files) => {
      for (const [id, choice] of Object.entries(params.targets ?? {})) {
        if (choice === 'carry') {
          let copy: ReturnType<typeof entryLine> | null = null;
          await editPlace(files, last, (doc) => {
            updateEntry(doc, id, (e) => {
              copy = entryLine({ ...e, state: 'open', link: undefined, moved: (e.moved ?? 0) + 1 });
              e.state = 'scheduled';
              e.link = month;
            });
          });
          if (copy) await editPlace(files, place, (doc) => putInSection(doc, TARGETS, [copy!]));
        } else {
          await editPlace(files, last, (doc) => updateEntry(doc, id, (e) => (e.state = choice === 'reached' ? 'done' : 'cancelled')));
        }
      }
      for (const [id, choice] of Object.entries(params.carry)) {
        if (choice === 'carry') await moveLine(files, last, id, month, asOf);
        else if (choice === 'someday') await moveLine(files, last, id, 'someday', asOf);
        else if (isMonth(choice)) await moveLine(files, last, id, choice, asOf);
        else await editPlace(files, last, (doc) => updateEntry(doc, id, (entry) => (entry.state = 'cancelled')));
      }
      for (const [id, choice] of Object.entries(params.future)) {
        if (choice === 'target') {
          let lines: ReturnType<typeof takeEntry> = null;
          await editPlace(files, 'future', (doc) => void (lines = takeEntry(doc, id)));
          if (lines) await editPlace(files, place, (doc) => putInSection(doc, TARGETS, lines!));
        } else {
          await moveLine(files, 'future', id, choice === 'month' ? month : choice === 'next' ? nextMonth(`${month}-01`) : choice, asOf);
        }
      }
      for (const [id, choice] of Object.entries(params.someday ?? {})) {
        if (choice === 'plan') await moveLine(files, 'someday', id, month, asOf);
        else await editPlace(files, 'someday', (doc) => updateEntry(doc, id, (e) => {
          if (choice === 'keep') e.from = today;
          else { e.state = 'cancelled'; e.archivedAt = `${isoDate(ctx.now())}T${fileTime(ctx.now())}`; }
        }));
      }
      if (params.pause.length || Object.keys(params.rhythms ?? {}).length) {
        await editPlace(files, 'routines', (doc) => {
          for (const [id, rhythm] of Object.entries(params.rhythms ?? {})) updateEntry(doc, id, (entry) => (entry.rhythm = rhythm));
          for (const id of params.pause) {
            const lines = takeEntry(doc, id);
            if (lines) putInSection(doc, PAUSED, lines);
          }
        });
      }
      if (params.repeats?.length) await writeRepeats(files, params.repeats);
      const now = ctx.now();
      const focus = (params.focus ?? params.intention)?.trim();
      await editPlace(files, place, (doc) => {
        if (focus) setMeta(doc, 'focus', focus);
        for (const text of params.newTargets ?? []) {
          const { entry } = parseDraft('task', text, today, { ignoreDate: true });
          if (entry.text) putInSection(doc, TARGETS, [entryLine({ ...entry, id: newId() })]);
        }
        setMeta(doc, 'started', `${isoDate(now)}T${fileTime(now)}`);
      });
    });
    const name = new Date(`${month}-01T12:00:00`).toLocaleDateString('en-GB', { month: 'long' });
    return { undo, log: { kind: 'ritual', item: 'Started the month', detail: name, where: place, matters: true }, toast: `✓ ${name} started` };
  },
};

/** A target for a month (this one or one ahead): a line under "## Targets" in that month's file. */
const target: Command<{ month: string; text: string }> = {
  name: 'month.target',
  title: 'Add a target for the month',
  async run(ctx, { month, text }) {
    const { entry } = parseDraft('task', text, ctx.today(), { ignoreDate: true });
    if (!entry.text) return {};
    entry.id = newId();
    const undo = await tracked(ctx, async (files) => {
      await editPlace(files, monthPlace(month), (doc) => putInSection(doc, TARGETS, [entryLine(entry)]));
    });
    return { undo, toast: `✓ Target · ${entry.text}` };
  },
};

/** The month's focus: which of the intentions this month is about. Empty = none. */
const focus: Command<{ month: string; text: string }> = {
  name: 'month.focus',
  title: "Set the month's focus",
  async run(ctx, { month, text }) {
    const undo = await tracked(ctx, async (files) => {
      await editPlace(files, monthPlace(month), (doc) => setMeta(doc, 'focus', text.trim()));
    });
    return { undo, toast: text.trim() ? '✓ Focus set' : 'Focus cleared' };
  },
};

/** "On the month" (R9 §8): a line of a day on the month's timeline, or off it again. The day file is not touched. */
const pick: Command<{ date: string; id: string; on: boolean }> = {
  name: 'month.pick',
  title: 'Put a line on the month',
  async run(ctx, { date, id, on }) {
    const undo = await tracked(ctx, async (files) => {
      await editPlace(files, monthPlace(date.slice(0, 7)), (doc) => void setPick(doc, date, id, on));
    });
    return { undo, toast: on ? '✓ On the month' : 'Off the month' };
  },
};

export const monthCommands: Command[] = [start, pick, target, focus];
