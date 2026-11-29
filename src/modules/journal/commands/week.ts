// Close the week (1.3.0, R9 §13): the method's weekly reflection, short and pleasant. Read the week's
// days, write up to 3 lines that moved you toward the month's focus and 3 that pulled you away, say
// how each target is going, give what was left open a place, give missed habits another day, and
// plan only what you can do in the week ahead, each on a day (option A, decided 30 Nov).
// One command, so one Undo takes it all back. The week's own file holds the review:
//   Journal/Weeks/2026-W48.md   ## Toward · ## Away · ## Targets · ## Next week

import { entryLine, putInSection, sectionEntries, setMeta, updateEntry } from '../../../core/format/doc';
import { LOG } from '../../../core/format/day';
import { parseDraft } from '../../../core/format/draft';
import { newId } from '../../../core/format/ids';
import type { Entry } from '../../../core/model';
import { AWAY, NEXT_WEEK, TARGETS, TOWARD, editPlace, monthPlace, monthTarget, weekPlace } from '../../../core/places';
import { fileTime, isoDate, shortDate } from '../../../core/rules/time';
import { moveLine } from '../../../core/commands/move';
import type { Command } from '../../../core/commands/registry';
import { tracked } from '../../../core/commands/track';
import { TICKS } from './routine';
import { mondayOfWeek, weekName } from '../rules/week';
import { addDays } from '../../../core/rules/time';

export type TargetPace = 'track' | 'behind' | 'reached';
/** A day ahead ("2026-12-01") · "week" (this week, no day: the month's list) · someday · drop. */
export type OpenChoice = 'week' | 'someday' | 'drop' | string;

export interface WeekCloseParams {
  week: string;
  toward: string[];
  away: string[];
  /** The month whose targets were looked at, and how each one goes. */
  month?: string;
  targets?: Record<string, TargetPace>;
  /** Tasks left open on the week's days. */
  open?: Array<{ date: string; id: string; to: OpenChoice }>;
  /** Missed habit days: another day, or skip. */
  habits?: Array<{ id: string; text: string; missed: string; to: string }>;
  /** The week ahead: what to do, each on a day or "week". */
  actions?: Array<{ text: string; day: string }>;
}

const PACE: Record<TargetPace, string> = { track: 'on track', behind: 'behind', reached: 'reached' };
const note = (text: string): Entry => ({ mark: 'note', state: 'open', text, indent: 0 });
const isDay = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s);

/** The month a week-ahead line goes to when it has no day: the month of the week's Thursday (ISO). */
export const weekMonth = (week: string) => addDays(mondayOfWeek(week), 10).slice(0, 7);

const close: Command<WeekCloseParams> = {
  name: 'week.close',
  title: 'Close the week',
  async run(ctx, params) {
    const { week } = params;
    const today = ctx.today();
    const ahead = weekMonth(week);
    const targetText = new Map<string, string>();

    const undo = await tracked(ctx, async (files) => {
      if (params.month) {
        await editPlace(files, monthPlace(params.month), (doc) => {
          for (const { entry } of sectionEntries(doc, TARGETS)) if (entry.id && params.targets?.[entry.id]) targetText.set(entry.id, entry.text);
          for (const [id, pace] of Object.entries(params.targets ?? {})) if (pace === 'reached') updateEntry(doc, id, (e) => (e.state = 'done'));
        });
      }
      for (const { date, id, to } of params.open ?? []) {
        if (to === 'drop') await editPlace(files, date, (doc) => updateEntry(doc, id, (e) => (e.state = 'cancelled')));
        else await moveLine(files, date, id, to === 'week' ? ahead : to, today);
      }
      for (const { id, text, missed, to } of params.habits ?? []) {
        const skip = to === 'skip';
        await editPlace(files, missed, (doc) => putInSection(doc, TICKS, [entryLine({ mark: 'task', state: skip ? 'cancelled' : 'moved', link: skip ? undefined : to, text, indent: 0, id })]));
        if (!skip) await editPlace(files, to, (doc) => {
          if (!sectionEntries(doc, TICKS).some(({ entry }) => entry.id === id)) putInSection(doc, TICKS, [entryLine({ mark: 'task', state: 'open', text, indent: 0, id, from: missed })]);
        });
      }
      const planned: string[] = [];
      for (const { text, day } of params.actions ?? []) {
        const { entry } = parseDraft('task', text, today, { ignoreDate: true });
        if (!entry.text) continue;
        entry.id = newId();
        if (isDay(day)) await editPlace(files, day, (doc) => putInSection(doc, LOG, [entryLine(entry)]));
        else {
          const dest = monthTarget(ahead, today);
          await editPlace(files, dest.place, (doc) => putInSection(doc, dest.section, [entryLine(entry)]));
        }
        planned.push(`${entry.text} · ${isDay(day) ? shortDate(day) : 'this week'}`);
      }
      const now = ctx.now();
      await editPlace(files, weekPlace(week), (doc) => {
        const mon = mondayOfWeek(week);
        setMeta(doc, 'from', mon);
        setMeta(doc, 'to', addDays(mon, 6));
        const put = (section: string, texts: string[]) => {
          const lines = texts.map((t) => t.trim()).filter(Boolean).map((t) => entryLine(note(t)));
          if (lines.length) putInSection(doc, section, lines);
        };
        put(TOWARD, params.toward.slice(0, 3));
        put(AWAY, params.away.slice(0, 3));
        put(TARGETS, Object.entries(params.targets ?? {}).filter(([id]) => targetText.has(id)).map(([id, pace]) => `${targetText.get(id)} · ${PACE[pace]}`));
        put(NEXT_WEEK, planned);
        setMeta(doc, 'closed', `${isoDate(now)}T${fileTime(now)}`);
      });
    });
    return { undo, log: { kind: 'ritual', item: 'Closed the week', detail: weekName(week), where: weekPlace(week), matters: true }, toast: `✓ ${weekName(week)} closed` };
  },
};

export const weekCommands: Command[] = [close];
