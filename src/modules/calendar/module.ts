// The Calendar module: the record. What every module has on a date (through
// the date spine) and what you did (the core's action log), at four levels:
//   widget   This week, on Home (right side unless moved)        Figma 117
//   peek     Month · Week · Agenda · Activity (as the tabs)        Figma 118, 127
//   panel    Month · Week · Agenda · Activity over half of Home  Figma 119
//   full     every page, its own layout (no Book)                Figma 120–121, 125–126
//   The level control (‹ Peek ◆◆◇ Full page ›) moves between them, same page.
// It never writes journal lines: things are added in the Journal or with Capture.
// Outside calendars (Outlook, Google, holidays: outside/) are read the same way, never written.
// It asks the "days closed" role (the Journal, if on) which days were closed, and fills the calendar view.

import { defineModule, type DateItem } from '../../core/modules';
import ActivityView from './ActivityView.svelte';
import AgendaView from './AgendaView.svelte';
import { setCalendarFiles } from './files';
import { resetCalendar } from './reset';
import ActivityFull from './full/ActivityFull.svelte';
import AgendaFull from './full/AgendaFull.svelte';
import WeekFull from './full/WeekFull.svelte';
import MonthFull from './full/MonthFull.svelte';
import CalendarPeek from './home/CalendarPeek.svelte';
import WeekWidget from './home/WeekWidget.svelte';
import { calendarNext } from './next.svelte';
import MonthView from './MonthView.svelte';
import { load, outside, outsideItems, refreshDue, setDayStart, setJournalHidden } from './outside/feeds.svelte';
import { minutesOf } from '../../core/rules/time';
import { outsideNext } from './outside/next';
import OutsideSettings from './outside/OutsideSettings.svelte';
import { writeRoute } from './outside/write';
import { outsideSearch } from './outside/search';
import WeekView from './WeekView.svelte';
import { CONTRACT } from '../../core/roles';
import { sheetOpen } from '../../core/rules/sheets';

export default defineModule({
  id: 'calendar',
  name: 'Calendar',
  icon: 'calendar',
  folder: 'Calendar',
  contract: CONTRACT,
  colour: 'var(--accent-sky)',
  note: 'Month · Week · Agenda, and the clock opens it',
  setup(api) {
    resetCalendar(); // first: a fresh start every time it's set up (C1.4)
    setCalendarFiles(api.files);
    api.pages.add({ id: 'month', name: 'Month', icon: 'calendar', panel: MonthView, frame: 'own', full: MonthFull, fullFrame: 'own' });
    api.pages.add({ id: 'week', name: 'Week', icon: 'columns', panel: WeekView, frame: 'own', full: WeekFull, fullFrame: 'own' });
    api.pages.add({ id: 'agenda', name: 'Agenda', icon: 'list', panel: AgendaView, frame: 'own', full: AgendaFull, fullFrame: 'own' });
    api.pages.add({ id: 'activity', name: 'Activity', icon: 'list', panel: ActivityView, frame: 'own', full: ActivityFull, fullFrame: 'own' });

    api.roles.fill('whats-next', calendarNext); // the chip: the first thing in the coming week, once today is done
    // Outside calendars (R12, 1.7.0): read-only events on the date spine, the pill, Settings.
    void load();
    setDayStart(() => minutesOf(api.ctx.clock.dayStartsAt));
    api.roles.fill('things-on-date', (from, to) => outsideItems(from, to));
    api.roles.fill('whats-next', outsideNext);
    api.settings.section(OutsideSettings);
    api.roles.fill('search-results', { find: outsideSearch(api.ctx) }); // its hits open through their own `open`
    api.background(() => void refreshDue()); // not awaited: a slow link never holds up the Journal's jobs
    // Its actions (G3): the outside calendars' Settings and Refresh from anywhere; the Journal chip while the Calendar is open.
    api.actions.add({ id: 'calendars-settings', name: 'Outside calendars…', icon: 'calendar-dots', where: 'anywhere', words: 'outlook google ical ics holidays work add link settings',
      run: () => api.ctx.openSettings?.('Calendar') });
    api.actions.add({ id: 'calendars-refresh', name: 'Refresh outside calendars', icon: 'arrows-clockwise', where: 'anywhere', words: 'outlook google ical sync fetch update reload',
      when: () => outside.feeds.length > 0, run: () => void refreshDue(0) });
    api.actions.add({ id: 'calendar-journal', get name() { return outside.journalHidden ? 'Show the Journal on the Calendar' : 'Hide the Journal on the Calendar'; }, icon: 'notebook', where: 'open',
      words: 'journal filter chip only outside calendars work', run: () => void setJournalHidden(!outside.journalHidden) });
    // On an outside event: write it in that day's log, through the Journal's capture route (as today; none with the Journal off).
    api.actions.add({ id: 'outside-write', where: { on: 'outside-event' }, icon: 'note-pencil', label: "Write in today's log",
      name: (item: DateItem) => (item.date === api.ctx.today ? "Write in today's log" : 'Write in that day’s log'),
      when: (item: DateItem) => !!writeRoute(api.ctx, item),
      run: (item: DateItem) => { const route = writeRoute(api.ctx, item); if (route) void api.ctx.run(route.name, route.params); } });
    // The calendar view (the clock, the pill's clash, the reminder card, Open a day's last way).
    api.roles.fill('calendar-view', {
      toggle: () => (sheetOpen(api.ctx.view.lanes, 'calendar') ? api.ctx.close('calendar') : api.ctx.open('calendar', 'month')),
      open: (date) => api.ctx.open('calendar', 'month', date),
      glance: () => (sheetOpen(api.ctx.view.lanes, 'calendar', 'glance') ? api.ctx.close('calendar') : api.ctx.peek('calendar', 'glance')),
      list: () => api.ctx.open('calendar', 'agenda'),
      get isOpen() { return sheetOpen(api.ctx.view.lanes, 'calendar'); },
    });
    api.home.widget(WeekWidget, { id: 'calendar.week', name: 'This week', side: 'right' });
    // The peek pages in the same order as the tabs; the widget opens Agenda (3 of 4).
    // The sheet grows with its content as far as the dock (1.9.0 G); the core caps it at the room there is.
    api.peek.add({ id: 'glance', name: 'Month', panel: 'month', component: CalendarPeek, height: 660 });
    api.peek.add({ id: 'week', name: 'Week', panel: 'week', component: CalendarPeek, height: 660 });
    api.peek.add({ id: 'coming', name: 'Agenda', panel: 'agenda', component: CalendarPeek, height: 660 });
    api.peek.add({ id: 'activity', name: 'Activity', panel: 'activity', component: CalendarPeek, height: 660 });
  },
});
