// The Journal module: the day files and everything in them (Timeline, Day,
// Top 3), Month, Future, Someday and Routines, and the rituals (Close the
// day, Quiet days, Month start). It owns the folders Days/ and Journal/.
// Everything it shows outside its own pages goes through the core's slots:
// the Today card (Home widget), the peek pages, the dock reminder, its part
// of Settings, and the roles it fills (foundation B3): the day page, things
// on a date, what's next, search results, capture, today's tasks (with notes
// under them, for Focus) and days closed. Switched off, all of it is gone
// and the rest of the app keeps working.

import { dayDoc, dayFileSource, dayFilesBetween } from '../../core/dates';
import { getMeta } from '../../core/format/doc';
import { monthPlace, readPlace, weekPlace } from '../../core/places';
import { addDays, nextMonth } from '../../core/rules/time';
import { dayLines, isClosed, log, top3, top3Slots } from '../../core/format/day';
import { defineModule, type DateItem, type PageContext } from '../../core/modules';
import type { FocusTask } from '../../core/rules/focus';
import { routeCapture, type CapturePage } from './capture';
import { dayCommands } from './commands/day';
import { focusCommands } from './commands/focus';
import { monthCommands } from './commands/month';
import { routineCommands } from './commands/routine';
import { somedayCommands } from './commands/someday';
import { top3Commands } from './commands/top3';
import { refreshEvening } from './evening.svelte';
import { resetJournal } from './reset';
import { journalNext } from './home/next';
import CloseDayBook from './CloseDayBook.svelte';
import CloseDaySide from './CloseDaySide.svelte';
import TimelineFull from './book/TimelineFull.svelte';
import TimelineWidget from './widgets/TimelineWidget.svelte';
import DockReminder from './home/DockReminder.svelte';
import JournalPeek from './home/JournalPeek.svelte';
import JournalSettings from './home/JournalSettings.svelte';
import { reminders, tickedIn } from './lists';
import { isDue, slotId, splitRhythm } from './rules/routines';
import TodayCard from './home/TodayCard.svelte';
import CatchUp from './CatchUp.svelte';
import CloseDay from './CloseDay.svelte';
import DayPanel from './DayPanel.svelte';
import FuturePanel from './FuturePanel.svelte';
import MonthPanel from './MonthPanel.svelte';
import MonthStart from './MonthStart.svelte';
import MonthStartBook from './MonthStartBook.svelte';
import MonthStartSide from './MonthStartSide.svelte';
import CloseWeek from './CloseWeek.svelte';
import CloseWeekBook from './CloseWeekBook.svelte';
import CloseWeekSide from './CloseWeekSide.svelte';
import { weekCommands } from './commands/week';
import { lineActions } from './actions';
import { dueRituals } from './rituals';
import { weekId } from './rules/week';
import RoutinesPanel from './RoutinesPanel.svelte';
import SomedayPanel from './SomedayPanel.svelte';
import TimelinePanel from './TimelinePanel.svelte';
import DayFull from './book/DayFull.svelte';
import FutureFull from './book/FutureFull.svelte';
import MonthFull from './book/MonthFull.svelte';
import RoutinesFull from './book/RoutinesFull.svelte';
import SomedayFull from './book/SomedayFull.svelte';
import ComingWidget from './widgets/ComingWidget.svelte';
import MonthWidget from './widgets/MonthWidget.svelte';
import RoutinesWidget from './widgets/RoutinesWidget.svelte';
import SomedayWidget from './widgets/SomedayWidget.svelte';
import TodayWidget from './widgets/TodayWidget.svelte';
import { daySearchSource, journalSearchSource } from './search';
import { CONTRACT } from '../../core/roles';

export default defineModule({
  id: 'journal',
  name: 'Journal',
  icon: 'book',
  folder: 'Journal',
  owns: ['Days'],
  contract: CONTRACT,
  colour: 'var(--accent-sky)',
  note: 'Day, Month, Future, Someday, Routines, Close the day, and the Today card',
  setup(api) {
    resetJournal(); // first: a fresh start every time it's set up (C1.4)
    [...top3Commands, ...dayCommands, ...routineCommands, ...monthCommands, ...focusCommands, ...somedayCommands, ...weekCommands].forEach((c) => api.commands.add(c));

    api.pages.add({ id: 'timeline', name: 'Timeline', icon: 'timeline', panel: TimelinePanel, full: TimelineFull, widget: RoutinesWidget });
    api.pages.add({
      id: 'day', name: 'Day', icon: 'sun', panel: DayPanel, full: DayFull, widget: TimelineWidget,
      watermark: (date, today) => String(Number((date ?? today).slice(8))),
    });
    api.pages.add({ id: 'month', name: 'Month', icon: 'calendar', panel: MonthPanel, full: MonthFull, widget: TodayWidget });
    api.pages.add({ id: 'future', name: 'Future', icon: 'compass', panel: FuturePanel, full: FutureFull, widget: MonthWidget, watermark: () => 'Q' });
    api.pages.add({ id: 'someday', name: 'Someday', icon: 'cloud', panel: SomedayPanel, full: SomedayFull, widget: ComingWidget });
    api.pages.add({ id: 'routines', name: 'Routines', icon: 'repeat', panel: RoutinesPanel, full: RoutinesFull, widget: SomedayWidget });

    api.rituals.add({ id: 'closeDay', name: 'Close the day', panel: CloseDay, full: CloseDayBook, side: CloseDaySide });
    // Close the day from anywhere (G3): Ctrl+K and Search's first rows.
    api.actions.add({ id: 'close-day', name: 'Close the day', icon: 'moon-stars', where: 'anywhere', first: 20, words: 'evening ritual review',
      run: () => api.ctx.ritual('closeDay', { date: api.ctx.today }) });
    // What you can do to a line: right-click on it, Ctrl+K while it's selected, Help's "On a line".
    for (const action of lineActions(() => api.ctx)) api.actions.add(action);
    api.rituals.add({ id: 'catchUp', name: 'Quiet days', panel: CatchUp });
    api.rituals.add({ id: 'monthStart', name: 'Start the month', panel: MonthStart, full: MonthStartBook, side: MonthStartSide });
    api.rituals.add({ id: 'weekClose', name: 'Close the week', panel: CloseWeek, full: CloseWeekBook, side: CloseWeekSide });

    // Search: its day files and pages. A hit opens the light way first (flow review S2): a day, Future, Someday or
    // this month in the small sheet with the line marked; another month or an archived line on the full page.
    const days0 = daySearchSource(api.vault);
    const pages0 = journalSearchSource(api.files);
    api.roles.fill('search-results', {
      find: async (query) => (await Promise.all([days0(query).catch(() => []), pages0(query).catch(() => [])])).flat(),
      open: (hit, full) => {
        const ctx = api.ctx;
        const kind = hit.place.startsWith('month:') ? 'month' : /^\d{4}-\d{2}-\d{2}$/.test(hit.place) ? 'day' : hit.place;
        const date = kind === 'day' ? hit.place : kind === 'month' ? `${hit.place.slice(6)}-01` : undefined;
        const sheet = !full && !hit.archived && (kind === 'day' || kind === 'future' || kind === 'someday' || (kind === 'month' && hit.place.slice(6) === ctx.today.slice(0, 7)));
        if (sheet) ctx.peek('journal', kind, kind === 'day' ? date : undefined, hit.entry.id);
        else ctx.openFull(kind, date);
      },
    });
    // The day page: Open a day lands on its Day panel.
    api.roles.fill('day-page', {
      open: (date) => api.ctx.open('journal', 'day', date),
      addLine: (date, text, id) => api.ctx.run('focus.log', { date, text, id }),
      editLine: (date, id, text) => api.ctx.run('focus.edit', { date, id, text }),
    });

    // Home: the Today card (widget), the peek pages, the dock reminder.
    api.home.widget(TodayCard, { id: 'journal.today', name: 'Today card', side: 'left' });
    api.roles.fill('whats-next', journalNext);
    const PEEK: Array<[string, string]> = [['timeline', 'Timeline'], ['day', 'Day'], ['month', 'Month'], ['future', 'Future'], ['someday', 'Someday'], ['routines', 'Routines']];
    // Day holds five lines and the open line under them (bug report 21 Nov), so it may grow taller.
    for (const [id, name] of PEEK) api.peek.add({ id, name, panel: id, component: JournalPeek, height: id === 'day' ? 420 : undefined });
    api.dock.reminder(DockReminder);
    api.settings.section(JournalSettings);

    // Dated things for the Calendar, the clock and reminders: the day files'
    // events and planned tasks, and today's Close the day.
    const days = dayFileSource(api.vault);
    api.roles.fill('things-on-date', async (from, to) => {
      const items: DateItem[] = await days(from, to);
      const ctx = api.ctx;
      const doc = ctx.day(ctx.today);
      if (ctx.today >= from && ctx.today <= to && !(doc && isClosed(doc))) {
        items.push({ date: ctx.today, time: ctx.clock.closeFrom.replace(':', '.'), title: 'Close the day', kind: 'info', module: 'journal', ritual: true });
      }
      // Close the week (Sundays 18.00) and Start the month (the month's last day) until done (1.4.0).
      const files = api.vault;
      const closedWeeks = new Map<string, boolean>();
      const startedMonths = new Map<string, boolean>();
      const weeks = new Set<string>(); const months = new Set<string>();
      for (let d = from; d <= to; d = addDays(d, 1)) { weeks.add(weekId(d)); months.add(nextMonth(`${d.slice(0, 7)}-01`)); }
      if (ctx.today >= from && ctx.today <= to) weeks.add(weekId(addDays(ctx.today, -7)));
      for (const w of weeks) closedWeeks.set(w, !!getMeta(await readPlace(files, weekPlace(w)), 'closed'));
      for (const m of months) startedMonths.set(m, !!getMeta(await readPlace(files, monthPlace(m)), 'started'));
      for (const r of dueRituals(from, to, { today: ctx.today, hour: ctx.now.getHours(), closeFrom: ctx.clock.closeFrom, closed: (w) => !!closedWeeks.get(w), started: (m) => !!startedMonths.get(m) })) {
        items.push({ date: r.date, time: r.time, title: r.text, kind: 'info', module: 'journal', ritual: true });
      }
      // Repeating tasks show once their month is started (real tasks in the day files): no copies ahead, so
      // Future and the Calendar aren't flooded by "every 3 days" (report 30 Nov 22.45).
      // Today's reminders at their times, until ticked (R9 §11): the clock's next-up chip and a notification.
      if (ctx.today >= from && ctx.today <= to) {
        await ctx.ensurePage('routines');
        for (const r of reminders(ctx.page('routines'))) {
          const { rhythm, times } = splitRhythm(r.rhythm);
          if (!r.id || !isDue(rhythm, ctx.today, () => false)) continue;
          for (const time of times) {
            const id = slotId(r.id, time);
            if (!tickedIn(doc, id)) items.push({ date: ctx.today, time, title: r.text, kind: 'task', module: 'journal', remind: 1, id, nudge: true });
          }
        }
      }
      return items;
    });

    // Captured lines: Today by default, /f /s /r elsewhere; in the Book, the open page.
    const PAGES = ['day', 'month', 'future', 'someday', 'routines'];
    api.roles.fill('capture-into', (text, { today, page = 'day', date, mark }) =>
      PAGES.includes(page) ? routeCapture(text, today, page as CapturePage, date, mark) : null,
    );

    // For Focus: today's tasks, and a line under the one worked on.
    const taskOf = (ctx: PageContext, e: { id?: string; text: string; tag?: string }): FocusTask => ({ date: ctx.today, id: e.id, text: e.text, tag: e.tag });
    api.roles.fill('todays-tasks', {
      top: () => {
        const doc = api.ctx.day(api.ctx.today);
        return doc ? top3Slots(doc).map(({ entry }) => entry).filter((e) => e.state === 'open').map((e) => taskOf(api.ctx, e)) : [];
      },
      all: () => {
        const doc = api.ctx.day(api.ctx.today);
        const lines = doc ? dayLines(doc).map(({ entry }) => entry) : [];
        return lines.filter((e) => e.mark === 'task' && e.state === 'open' && e.indent === 0).map((e) => taskOf(api.ctx, e));
      },
      noteUnder: (item, text, id) => api.ctx.run('focus.log', { date: item.date, under: item.id, text, id }),
      editNote: (item, text) => api.ctx.run('focus.edit', { date: item.date, id: item.id, text }),
    });
    api.roles.fill('days-closed', async (from, to) => {
      const closed: string[] = [];
      for (const date of await dayFilesBetween(api.vault, from, to)) {
        const doc = await dayDoc(api.vault, date);
        const mark = doc && getMeta(doc, 'closed');
        if (mark && mark !== 'skipped') closed.push(date);
      }
      return closed;
    });

    // Every 15 s and after every change: today's file, the evening state, the close-the-day pop-up.
    api.background((ctx) => refreshEvening(ctx, api.vault));
  },
});
