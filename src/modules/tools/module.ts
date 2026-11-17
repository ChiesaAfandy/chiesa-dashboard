// Tools: Capture, Focus, Search and Settings (Figma "Menu · Tools"). Each
// page draws its own container over Home (frame 'own').
// Capture also opens over any app with Ctrl+Alt+. (the small capture window).

import { defineModule } from '../../core/modules';
import CapturePanel from './CapturePanel.svelte';
import FocusPanel from './FocusPanel.svelte';
import SearchPanel from './SearchPanel.svelte';
import SettingsPanel from './SettingsPanel.svelte';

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
    api.pages.add({ id: 'settings', name: 'Settings', icon: 'gear', panel: SettingsPanel, frame: 'own' });
  },
});
