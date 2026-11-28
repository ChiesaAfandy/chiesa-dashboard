// Month start (the ritual on the first day of a month, or the first time the
// app opens in it). One command, so one Undo takes it all back.
//   1 Last month: what is still open → carry over · Someday · drop
//   2 Future log: this month's items → this month · a day · not yet (next month)
//   3 Welcome: pause routines you won't do, the month's intention

import { getMeta, putInSection, setMeta, takeEntry, updateEntry } from '../../../core/format/doc';
import { PAUSED, editPlace, monthPlace } from '../../../core/places';
import { fileTime, isoDate, nextMonth } from '../../../core/rules/time';
import { moveLine } from '../../../core/commands/move';
import type { Command } from '../../../core/commands/registry';
import { tracked } from '../../../core/commands/track';
import { setPick } from '../../../core/format/onMonth';

export type CarryChoice = 'carry' | 'someday' | 'drop';
/** "month" = this month's plan, "next" = not yet, or a day "2026-12-04". */
export type FutureChoice = 'month' | 'next' | string;

export interface MonthStartParams {
  month: string;
  /** Open tasks of last month's plan, by id. */
  carry: Record<string, CarryChoice>;
  /** This month's Future items, by id. */
  future: Record<string, FutureChoice>;
  /** Routines to pause. */
  pause: string[];
  /** Routines whose rhythm changes: id → "daily", "4w", "mon,wed,fri"… */
  rhythms?: Record<string, string>;
  intention?: string;
}

/** The month before, "2026-12" → "2026-11". */
export function previousMonth(month: string): string {
  const [y, m] = month.split('-').map(Number);
  return m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, '0')}`;
}

const start: Command<MonthStartParams> = {
  name: 'month.start',
  title: 'Start the month',
  async run(ctx, params) {
    const { month } = params;
    const last = monthPlace(previousMonth(month));
    const today = ctx.today();

    const undo = await tracked(ctx, async (files) => {
      for (const [id, choice] of Object.entries(params.carry)) {
        if (choice === 'carry') await moveLine(files, last, id, month, today);
        else if (choice === 'someday') await moveLine(files, last, id, 'someday', today);
        else await editPlace(files, last, (doc) => updateEntry(doc, id, (entry) => (entry.state = 'cancelled')));
      }
      for (const [id, choice] of Object.entries(params.future)) {
        await moveLine(files, 'future', id, choice === 'month' ? month : choice === 'next' ? nextMonth(`${month}-01`) : choice, today);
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
      const now = ctx.now();
      await editPlace(files, monthPlace(month), (doc) => {
        if (params.intention?.trim() && !getMeta(doc, 'intention')) setMeta(doc, 'intention', params.intention.trim());
        setMeta(doc, 'started', `${isoDate(now)}T${fileTime(now)}`);
      });
    });
    const name = new Date(`${month}-01T12:00:00`).toLocaleDateString('en-GB', { month: 'long' });
    return { undo, log: { kind: 'ritual', item: 'Started the month', detail: name, where: monthPlace(month), matters: true }, toast: '✓ New month started' };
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

/** The month's intention (shown on top of its timeline). */
const intention: Command<{ month: string; text: string }> = {
  name: 'month.intention',
  title: "Set the month's intention",
  async run(ctx, { month, text }) {
    const undo = await tracked(ctx, async (files) => {
      await editPlace(files, monthPlace(month), (doc) => setMeta(doc, 'intention', text.trim()));
    });
    return { undo, toast: '✓ Intention saved' };
  },
};

export const monthCommands: Command[] = [start, pick, intention];
