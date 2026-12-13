// The Calendar module: shows what every module has on a date.
// Built in Phase 3, when the date spine exists.

import { defineModule } from '../../core/modules';

export default defineModule({
  id: 'calendar',
  name: 'Calendar',
  icon: 'calendar',
  folder: 'Calendar',
  setup(api) {
    api.pages.add({ id: 'month', name: 'Month', icon: 'calendar' });
    api.pages.add({ id: 'week', name: 'Week', icon: 'columns' });
    api.pages.add({ id: 'agenda', name: 'Agenda', icon: 'list' });
  },
});
