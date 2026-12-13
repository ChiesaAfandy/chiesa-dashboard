// Tools: Capture, Focus and Search (Figma "Menu · Tools"). Each page draws
// its own small container over Home (frame 'own'). Settings joins in Phase 5.
// Capture also opens over any app with Ctrl+Alt+. (the small capture window).

import { defineModule } from '../../core/modules';
import CapturePanel from './CapturePanel.svelte';
import FocusPanel from './FocusPanel.svelte';
import SearchPanel from './SearchPanel.svelte';

export default defineModule({
  id: 'tools',
  name: 'Tools',
  icon: 'gear',
  folder: 'Tools',
  side: 'right',
  setup(api) {
    api.pages.add({ id: 'capture', name: 'Capture', icon: 'plus', panel: CapturePanel, frame: 'own' });
    api.pages.add({ id: 'focus', name: 'Focus', icon: 'clock', panel: FocusPanel, frame: 'own' });
    api.pages.add({ id: 'search', name: 'Search', icon: 'search', panel: SearchPanel, frame: 'own' });
  },
});
