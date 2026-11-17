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
import { journalSearchSource } from './search';

export default defineModule({
  id: 'journal',
  name: 'Journal',
  icon: 'book',
  folder: 'Journal',
  setup(api) {
    api.pages.add({ id: 'timeline', name: 'Timeline', icon: 'timeline', panel: TimelinePanel });
    api.pages.add({ id: 'day', name: 'Day', icon: 'sun', panel: DayPanel, full: DayFull, widget: RoutinesWidget });
    api.pages.add({ id: 'month', name: 'Month', icon: 'calendar', panel: MonthPanel, full: MonthFull, widget: TodayWidget });
    api.pages.add({ id: 'future', name: 'Future', icon: 'compass', panel: FuturePanel, full: FutureFull, widget: MonthWidget });
    api.pages.add({ id: 'someday', name: 'Someday', icon: 'cloud', panel: SomedayPanel, full: SomedayFull, widget: ComingWidget });
    api.pages.add({ id: 'routines', name: 'Routines', icon: 'repeat', panel: RoutinesPanel, full: RoutinesFull, widget: SomedayWidget });

    api.rituals.add({ id: 'closeDay', name: 'Close the day', panel: CloseDay });
    api.rituals.add({ id: 'catchUp', name: 'Quiet days', panel: CatchUp });
    api.rituals.add({ id: 'monthStart', name: 'Month start', panel: MonthStart });

    api.search.provide(journalSearchSource(api.files));
  },
});
