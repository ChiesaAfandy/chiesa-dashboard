// The Journal module: Timeline, Day, Month, Future, Someday and Routines pages, and the
// rituals (Close the day, Quiet days, Month start).

import { defineModule } from '../../core/modules';
import CatchUp from './CatchUp.svelte';
import CloseDay from './CloseDay.svelte';
import DayPanel from './DayPanel.svelte';
import FuturePanel from './FuturePanel.svelte';
import MonthPanel from './MonthPanel.svelte';
import MonthStart from './MonthStart.svelte';
import RoutinesPanel from './RoutinesPanel.svelte';
import SomedayPanel from './SomedayPanel.svelte';
import TimelinePanel from './TimelinePanel.svelte';

export default defineModule({
  id: 'journal',
  name: 'Journal',
  icon: 'book',
  folder: 'Journal',
  setup(api) {
    api.pages.add({ id: 'timeline', name: 'Timeline', icon: 'timeline', panel: TimelinePanel });
    api.pages.add({ id: 'day', name: 'Day', icon: 'sun', panel: DayPanel });
    api.pages.add({ id: 'month', name: 'Month', icon: 'calendar', panel: MonthPanel });
    api.pages.add({ id: 'future', name: 'Future', icon: 'compass', panel: FuturePanel });
    api.pages.add({ id: 'someday', name: 'Someday', icon: 'cloud', panel: SomedayPanel });
    api.pages.add({ id: 'routines', name: 'Routines', icon: 'repeat', panel: RoutinesPanel });

    api.rituals.add({ id: 'closeDay', name: 'Close the day', panel: CloseDay });
    api.rituals.add({ id: 'catchUp', name: 'Quiet days', panel: CatchUp });
    api.rituals.add({ id: 'monthStart', name: 'Month start', panel: MonthStart });
  },
});
