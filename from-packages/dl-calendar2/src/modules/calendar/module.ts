// The Calendar module: the record. What every module has on a date (through
// the date spine) and what you did (the core's action log), at four levels:
//   widget   This week, on Home (right side unless moved)        Figma 117
//   peek     Coming up · This week · The month at a glance       Figma 118
//   panel    Month · Week · Agenda · Activity over half of Home  Figma 119
//   full     Month and Activity, its own layout (no Book)        Figma 120–121
// It never writes journal lines: things are added in the Journal or with Capture.
// It asks the Journal (if on) which days were closed.

import { defineModule } from '../../core/modules';
import ActivityView from './ActivityView.svelte';
import AgendaView from './AgendaView.svelte';
import { setCalendarFiles } from './files';
import ActivityFull from './full/ActivityFull.svelte';
import MonthFull from './full/MonthFull.svelte';
import CalendarPeek from './home/CalendarPeek.svelte';
import WeekWidget from './home/WeekWidget.svelte';
import MonthView from './MonthView.svelte';
import WeekView from './WeekView.svelte';

export default defineModule({
  id: 'calendar',
  name: 'Calendar',
  icon: 'calendar',
  folder: 'Calendar',
  setup(api) {
    setCalendarFiles(api.files);
    api.pages.add({ id: 'month', name: 'Month', icon: 'calendar', panel: MonthView, frame: 'own', full: MonthFull, fullFrame: 'own' });
    api.pages.add({ id: 'week', name: 'Week', icon: 'columns', panel: WeekView, frame: 'own' });
    api.pages.add({ id: 'agenda', name: 'Agenda', icon: 'list', panel: AgendaView, frame: 'own' });
    api.pages.add({ id: 'activity', name: 'Activity', icon: 'list', panel: ActivityView, frame: 'own', full: ActivityFull, fullFrame: 'own' });

    api.home.widget(WeekWidget, { id: 'calendar.week', name: 'This week', side: 'right' });
    api.peek.add({ id: 'coming', name: 'Coming up', panel: 'agenda', component: CalendarPeek, height: 460 });
    api.peek.add({ id: 'week', name: 'This week', panel: 'activity', component: CalendarPeek, height: 460 });
    api.peek.add({ id: 'glance', name: 'Month at a glance', panel: 'month', component: CalendarPeek, height: 460 });
  },
});
