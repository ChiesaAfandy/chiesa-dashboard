// Focus (Figma "Focus · …"): Pomodoro, Timer and Stopwatch. It sits on the
// core's Tools shelf (`menu: 'tools'`) and by the clock. It asks the Journal
// for tasks to work on and writes "◷ 25 min focus" under them; with the
// Journal off it runs without a task and the session goes to the action log.

import { defineModule } from '../../core/modules';
import FocusPanel from './FocusPanel.svelte';

export default defineModule({
  id: 'focus',
  name: 'Focus',
  icon: 'clock',
  folder: 'Focus',
  menu: 'tools',
  setup(api) {
    api.pages.add({ id: 'focus', name: 'Focus', icon: 'clock', panel: FocusPanel, frame: 'own' });
  },
});
