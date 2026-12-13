// The Journal module: the pages over the day files, plus the month plan,
// Future, Someday and Routines. Pages get their panels in Phases 2 and 3.

import { defineModule } from '../../core/modules';

export default defineModule({
  id: 'journal',
  name: 'Journal',
  icon: 'book',
  folder: 'Journal',
  setup(api) {
    api.pages.add({ id: 'day', name: 'Day', icon: 'sun' });
    api.pages.add({ id: 'month', name: 'Month', icon: 'calendar' });
    api.pages.add({ id: 'future', name: 'Future', icon: 'compass' });
    api.pages.add({ id: 'someday', name: 'Someday', icon: 'cloud' });
    api.pages.add({ id: 'routines', name: 'Routines', icon: 'repeat' });
  },
});
