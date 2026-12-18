// Focus (Figma 129–133): Pomodoro, Timer and Stopwatch. It lives on the left
// of Home: the Focus diamond by the clock opens its card under the Today card
// (the widget, quick actions); its peek takes the Today card's place; its
// panel covers the left column as the Journal's does; its full page has the
// details and the main clock big. While it runs the main clock is the timer.
// It sits on the core's Tools shelf too (`menu: 'tools'`). It fills the timer
// role, asks "today's tasks" for tasks and writes "◷ 25 min focus" under them;
// with nobody filling it, it runs without a task and the session goes to the action log.

import { defineModule } from '../../core/modules';
import FocusCard from './FocusCard.svelte';
import FocusFull from './FocusFull.svelte';
import FocusPanel from './FocusPanel.svelte';
import FocusPeek from './FocusPeek.svelte';
import FocusSettings from './FocusSettings.svelte';
import { focusUi, resetFocus } from './state.svelte';
import { CONTRACT } from '../../core/roles';

export default defineModule({
  id: 'focus',
  name: 'Focus',
  icon: 'clock',
  folder: 'Focus',
  menu: 'tools',
  contract: CONTRACT,
  colour: 'var(--accent-violet)', // its violet skin (C3.3)
  note: 'Pomodoro, Timer and Stopwatch, in Tools',
  setup(api) {
    resetFocus(); // first: a fresh start every time it's set up (C1.4)
    api.pages.add({ id: 'focus', name: 'Focus', icon: 'clock', panel: FocusPanel, frame: 'own', full: FocusFull, fullFrame: 'own' });
    // The card shows when asked, and by itself when a session just ended.
    api.home.widget(FocusCard, {
      id: 'focus.card',
      name: 'Focus card',
      side: 'left',
      dock: 'clock', // right above the clock, its peek above it
      shown: () => focusUi.open || ['done', 'stopped'].includes(api.ctx.focus.state.phase) || [api.ctx.view.lanes.left.quick, api.ctx.view.lanes.right.quick].some((q) => q?.startsWith('focus:')),
    });
    api.peek.add({ id: 'today', name: 'Today', panel: 'focus', component: FocusPeek, height: 300 });
    api.peek.add({ id: 'week', name: 'Week', panel: 'focus', component: FocusPeek, height: 300 });
    api.settings.section(FocusSettings);
    // Its action (G3): Ctrl+K and the right-click quick menu (after Search), and Search's first rows.
    api.actions.add({ id: 'focus', get name() { return focusUi.open ? 'Hide the Focus card' : 'Focus'; }, icon: 'timer', where: 'anywhere', menu: 12, first: 30,
      words: 'pomodoro timer start', run: () => { api.ctx.close(); focusUi.open = !focusUi.open; } });
    api.roles.fill('timer', {
      show: () => void (focusUi.open = true),
      toggle: () => void (focusUi.open = !focusUi.open),
      get open() {
        return focusUi.open;
      },
    });
  },
});
