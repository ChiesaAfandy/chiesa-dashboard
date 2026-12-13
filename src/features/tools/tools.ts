// The core's own entry in the menu: Tools (Figma "Menu · Tools"). Capture,
// Search and Settings belong to the core because they work across every
// module; a module can join this shelf with its own pages (Focus does,
// with `menu: 'tools'`).

import type { LoadedModule } from '../../core/modules';
import CapturePanel from './CapturePanel.svelte';
import SearchPanel from './SearchPanel.svelte';
import SettingsPanel from './SettingsPanel.svelte';
import ReportsPanel from './ReportsPanel.svelte';
import RestorePanel from './RestorePanel.svelte';
import ShortcutsPanel from './ShortcutsPanel.svelte';

export function coreTools(): LoadedModule {
  return {
    def: { id: 'tools', name: 'Tools', icon: 'tools', folder: '', side: 'right', setup: () => {} },
    pages: [
      { id: 'capture', name: 'Capture', icon: 'plus', panel: CapturePanel, frame: 'own', place: 'centre' },
      { id: 'search', name: 'Search', icon: 'search', panel: SearchPanel, frame: 'own', place: 'centre', offShelf: true }, // on the dock
      { id: 'settings', name: 'Settings', icon: 'gear', panel: SettingsPanel, frame: 'own', offShelf: true }, // in the system strip
      { id: 'keys', name: 'Help', icon: 'question', panel: ShortcutsPanel, frame: 'own', place: 'centre', offShelf: true },
      { id: 'restore', name: 'Restore from a backup', icon: 'arrow-counter-clockwise', panel: RestorePanel, frame: 'own', place: 'centre', offShelf: true }, // Settings, the palette
      { id: 'reports', name: 'Reports', icon: 'list-checks', panel: ReportsPanel, frame: 'own', place: 'centre', offShelf: true }, // Help, Settings, the palette
    ],
    dateSources: [], rituals: [], searchSources: [], widgets: [], nextSources: [], peeks: [], dockReminders: [],
    settingsSections: [], captureRouters: [], background: [],
  };
}
