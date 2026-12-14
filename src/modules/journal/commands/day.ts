// Commands on a whole day: the mood, closing the day, catching up on quiet days.

import { entryLine, findEntry, putInSection, setMeta, getMeta, setSectionText, takeEntry, updateEntry, type Line } from '../../../core/format/doc';
import { LOG, liftTop3, top3 } from '../../../core/format/day';
import { parseDraft } from '../../../core/format/draft';
import { newId } from '../../../core/format/ids';
import { editDay } from '../../../core/files';
import type { Mood } from '../../../core/model';
import { addDays, fileTime, isoDate, nextMonth } from '../../../core/rules/time';
import { moveLine } from '../../../core/commands/move';
import type { Command } from '../../../core/commands/registry';
import { tracked } from '../../../core/commands/track';

const setMood: Command<{ date: string; mood: Mood }> = {
  name: 'day.setMood',
  title: 'Set how the day felt',
  async run(ctx, { date, mood }) {
    const undo = await tracked(ctx, async (files) => {
      await editDay(files, date, (doc) => setMeta(doc, 'mood', mood));
    });
    return { undo };
  },
  log: ({ date, mood }) => ({ kind: 'mood', detail: mood, where: date, matters: true }),
};

/** What to do with a task that is still open when the day closes. */
/** 'done': it got done after all (report 30 Nov 22.49: tick it without leaving Close the day). */
export type OpenChoice = 'done' | 'tomorrow' | 'future' | 'someday' | 'drop';
/** A pick for tomorrow's Top 3: a task that is (or will be) there, or a new one. */
export type Top3Pick = { id: string } | { text: string };

export interface CloseParams {
  date: string;
  mood?: Mood;
  /** "On your mind": saved as a = line. */
  moodLine?: string;
  /** The day's Journal text ("## On my mind"), when it was changed in Close the day. */
  journal?: string;
  choices: Record<string, OpenChoice>;
  /** Tomorrow's Top 3 in order. Empty = leave tomorrow as it is. (Before 1.2.0; `ranks` replaces it.) */
  top3?: Top3Pick[];
  /** 1.2.0: tomorrow's priorities in rank order (ids of lines already there or going there now). Others lose the mark. */
  ranks?: string[];
  /** Tomorrow's intention, written only if tomorrow has none yet. */
  intention?: string;
}

/**
 * Close the day (the evening ritual), all at once so one Undo takes it back.
 * Nothing is written while the steps are being filled in.
 */
const close: Command<CloseParams> = {
  name: 'day.close',
  title: 'Close the day',
  async run(ctx, params) {
    const { date, choices } = params;
    const tomorrow = addDays(date, 1);
    const now = ctx.now();

    const undo = await tracked(ctx, async (files) => {
      // 1 · On your mind and the mood.
      await editDay(files, date, (doc) => {
        if (params.mood) setMeta(doc, 'mood', params.mood);
        if (params.journal !== undefined) setSectionText(doc, MIND, params.journal);
        // Several lines stay several lines: the first is the = line, the rest sit under it
        // (on 27 Nov the extra lines were written as loose text and broke the file).
        const [first, ...more] = (params.moodLine ?? '').split('\n').map((l) => l.trim()).filter(Boolean);
        if (first) putInSection(doc, LOG, [
          entryLine({ mark: 'mood', state: 'open', text: first, indent: 0, id: newId(), loggedAt: fileTime(now) }),
          ...more.map((text) => entryLine({ mark: 'mood', state: 'open', text, indent: 2, id: newId() })),
        ]);
      });

      // 2 · Still open: tomorrow, Future, Someday, or drop.
      for (const [id, choice] of Object.entries(choices)) {
        if (choice === 'done') await editDay(files, date, (doc) => updateEntry(doc, id, (entry) => (entry.state = 'done')));
        else if (choice === 'tomorrow') await moveLine(files, date, id, tomorrow, ctx.today());
        else if (choice === 'future') await moveLine(files, date, id, nextMonth(date), ctx.today());
        else if (choice === 'someday') await moveLine(files, date, id, 'someday', ctx.today());
        else await editDay(files, date, (doc) => updateEntry(doc, id, (entry) => (entry.state = 'cancelled')));
      }

      // 3 · Tomorrow's Top 3: the picked lines are marked where they are; new ones go at the end of the log.
      await editDay(files, tomorrow, (doc) => {
        if (params.ranks) {
          liftTop3(doc, LOG);
          const keep = params.ranks.filter((id) => findEntry(doc, id)?.entry.mark === 'task');
          for (const { entry } of top3(doc)) if (!keep.includes(entry.id!)) updateEntry(doc, entry.id!, (e) => { delete e.top; delete e.rank; });
          keep.forEach((id, n) => updateEntry(doc, id, (e) => { e.top = true; e.rank = n + 1; }));
        } else if (params.top3?.length) {
          liftTop3(doc, LOG);
          for (const { entry } of top3(doc)) updateEntry(doc, entry.id!, (e) => void delete e.top);
          for (const pick of params.top3) {
            if ('id' in pick) updateEntry(doc, pick.id, (e) => void (e.top = true));
            else {
              const { entry } = parseDraft('task', pick.text, tomorrow);
              if (entry.text) putInSection(doc, LOG, [entryLine({ ...entry, top: true, id: newId() })]);
            }
          }
        }
        if (params.intention && !getMeta(doc, 'intention')) setMeta(doc, 'intention', params.intention);
      });

      // 4 · Closed.
      await editDay(files, date, (doc) => setMeta(doc, 'closed', `${isoDate(now)}T${fileTime(now)}`));
    });

    const count = (c: OpenChoice) => Object.values(choices).filter((x) => x === c).length;
    const said = [[count('done'), 'done'], [count('tomorrow'), 'to tomorrow'], [count('future') + count('someday'), 'moved on'], [count('drop'), 'dropped']].filter(([n]) => n).map(([n, w]) => `${n} ${w}`);
    const log = { kind: 'closed' as const, detail: [params.mood, ...said].filter(Boolean).join(' · ') || undefined, where: date, matters: true };
    return { undo, log, undoName: 'Day closed', toast: params.ranks ? '✓ Day closed · tomorrow is ready. Good night.' : "✓ Day closed · tomorrow's top 3 is ready. Good night." };
  },
};

/**
 * Quiet days (nothing written): one optional line each, then they count as
 * looked at. Nothing resets and nothing turns red.
 */
const catchUp: Command<{ dates: string[]; lines: Record<string, string> }> = {
  name: 'day.catchUp',
  title: 'Catch up on quiet days',
  async run(ctx, { dates, lines }) {
    const now = ctx.now();
    const undo = await tracked(ctx, async (files) => {
      for (const date of dates) {
        await editDay(files, date, (doc) => {
          const text = lines[date]?.trim();
          if (text) putInSection(doc, LOG, [entryLine({ ...parseDraft('note', text, '').entry, id: newId() })]);
          setMeta(doc, 'closed', text ? `${isoDate(now)}T${fileTime(now)}` : 'skipped');
        });
      }
    });
    return { undo, log: { kind: 'ritual', item: 'Caught up', detail: `${dates.length} quiet ${dates.length === 1 ? 'day' : 'days'}`, matters: true }, toast: '✓ Caught up' };
  },
};

/** "## On my mind": free text at the end of the day file (the Book's right page). */
export const MIND = 'On my mind';
const setMind: Command<{ date: string; text: string }> = {
  name: 'day.setMind',
  title: 'Write what is on your mind',
  async run(ctx, { date, text }) {
    const undo = await tracked(ctx, async (files) => {
      await editDay(files, date, (doc) => setSectionText(doc, MIND, text));
    });
    return { undo };
  },
  log: ({ date, text }) => (text.trim() ? { kind: 'mind', item: text.trim().split('\n')[0].slice(0, 120), where: date, matters: true } : undefined),
};

export const dayCommands: Command[] = [setMood, close, catchUp, setMind];
