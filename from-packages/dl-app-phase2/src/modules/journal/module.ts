// The Journal module: the pages over the day files, plus the month plan,
// Future, Someday and Routines (Phase 3), and the evening rituals.

import { defineModule } from '../../core/modules';
import CatchUp from './CatchUp.svelte';
import CloseDay from './CloseDay.svelte';
import DayPanel from './DayPanel.svelte';

export default defineModule({
  id: 'journal',
  name: 'Journal',
  icon: 'book',
  folder: 'Journal',
  setup(api) {
    api.pages.add({ id: 'day', name: 'Day', icon: 'sun', panel: DayPanel });
    api.pages.add({ id: 'month', name: 'Month', icon: 'calendar' });
    api.pages.add({ id: 'future', name: 'Future', icon: 'compass' });
    api.pages.add({ id: 'someday', name: 'Someday', icon: 'cloud' });
    api.pages.add({ id: 'routines', name: 'Routines', icon: 'repeat' });

    api.rituals.add({ id: 'closeDay', name: 'Close the day', panel: CloseDay });
    api.rituals.add({ id: 'catchUp', name: 'Quiet days', panel: CatchUp });
  },
});
