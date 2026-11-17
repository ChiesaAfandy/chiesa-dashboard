// The Calendar module: what every module has on a date, through the date
// spine. Opened by clicking the clock, or from the menu. Its pages draw their
// own small glass panel (Figma "Calendar · Panel"), so Home stays visible.

import { defineModule } from '../../core/modules';
import AgendaView from './AgendaView.svelte';
import MonthView from './MonthView.svelte';
import WeekView from './WeekView.svelte';

export default defineModule({
  id: 'calendar',
  name: 'Calendar',
  icon: 'calendar',
  folder: 'Calendar',
  setup(api) {
    api.pages.add({ id: 'month', name: 'Month', icon: 'calendar', panel: MonthView, frame: 'own' });
    api.pages.add({ id: 'week', name: 'Week', icon: 'columns', panel: WeekView, frame: 'own' });
    api.pages.add({ id: 'agenda', name: 'Agenda', icon: 'list', panel: AgendaView, frame: 'own' });
  },
});
