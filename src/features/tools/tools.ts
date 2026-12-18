// The core's own entry in the menu: Tools (Figma "Menu · Tools"). Capture,
// Search and Settings belong to the core because they work across every
// module; a module can join this shelf with its own pages (Focus does,
// with `menu: 'tools'`).

import type { ActionDef } from '../../core/commandList';
import type { LoadedModule, PageContext } from '../../core/modules';
import { CONTRACT } from '../../core/roles';
import { openReportBox } from '../../platform/reports';
import { toggleHidden } from '../../state/fade.svelte';
import { toggleMonitor } from '../../state/placement.svelte';
import { setOverlayMode, ui, undoLast } from '../../state/ui.svelte';
import { toggleCompact } from '../../state/view.svelte';
import CapturePanel from './CapturePanel.svelte';
import SearchPanel from './SearchPanel.svelte';
import SettingsPanel from './SettingsPanel.svelte';
import ReportsPanel from './ReportsPanel.svelte';
import RestorePanel from './RestorePanel.svelte';
import ShortcutsPanel from './ShortcutsPanel.svelte';

/** The core's own actions (foundation B4.3): the tools that work across every module, in Help's two groups.
 *  The global keys are registered in Rust (src-tauri/src/lib.rs) under the same ids. */
export function coreActions(ctx: PageContext): ActionDef[] {
  return [
    // From any app (global keys, src-tauri/src/lib.rs)
    { id: 'capture', name: 'Capture a line', icon: 'plus', keys: 'Ctrl+Alt+.', where: 'anywhere', group: 'From any app', menu: 10, first: 10, words: 'add write log new',
      run: () => ctx.open('tools', 'capture') },
    { id: 'report', name: 'Report a bug or idea', icon: 'pencil', keys: 'Ctrl+Alt+/', where: 'anywhere', group: 'From any app', words: 'feedback problem screenshot',
      run: () => void openReportBox() },
    { id: 'hide', name: 'Hide the dashboard', icon: 'eye-slash', keys: 'Ctrl+Alt+H', where: 'anywhere', group: 'From any app', menu: 30, first: 40, words: 'show visibility',
      run: () => { ctx.close(); void toggleHidden(); } },
    { id: 'monitor', get name() { return ui.onMain ? 'Back to the side monitor' : 'Move to the main monitor'; }, icon: 'monitor-arrow-up', keys: 'Ctrl+Alt+M', where: 'anywhere', group: 'From any app', menu: 21,
      words: 'screen display switch type comfortable', when: () => ui.monitors > 1, run: () => void toggleMonitor() },
    // On the dashboard
    { id: 'search', name: 'Search', icon: 'magnifying-glass', keys: 'Ctrl+K', where: 'anywhere', group: 'On the dashboard', menu: 11, words: 'find palette command',
      run: () => ctx.open('tools', 'search') },
    { id: 'undo', name: 'Undo the last change', icon: 'arrow-counter-clockwise', keys: 'Ctrl+Z', where: 'anywhere', group: 'On the dashboard', words: 'back revert',
      run: () => void undoLast() },
    { id: 'reports', name: 'See reports', icon: 'list-checks', where: 'anywhere', group: 'On the dashboard', words: 'bugs ideas feedback list export tick',
      run: () => ctx.open('tools', 'reports') },
    { id: 'restore', name: 'Restore from a backup', icon: 'arrow-counter-clockwise', where: 'anywhere', group: 'On the dashboard', words: 'backup back up zip undo old version recover',
      run: () => ctx.open('tools', 'restore') },
    { id: 'help', name: 'Help and shortcuts', icon: 'question', keys: '?', where: 'anywhere', group: 'On the dashboard', menu: 32, words: 'keys keyboard how',
      run: () => ctx.open('tools', 'keys') },
    { id: 'compact', get name() { return ui.view === 'compact' ? 'Full: show everything' : 'Compact: just the clock'; }, get icon() { return ui.view === 'compact' ? 'arrows-out-simple' : 'arrows-in-simple'; },
      keys: 'Ctrl+Alt+C', where: 'anywhere', group: 'From any app', menu: 19, words: 'small clock quiet mini minimize cards full home tidy', run: () => toggleCompact() },
    { id: 'overlay', name: 'Overlay mode', icon: 'stack', where: 'anywhere', group: 'On the dashboard', menu: 20, get on() { return ui.overlay; }, words: 'float on top game click through',
      run: () => setOverlayMode(!ui.overlay) },
    { id: 'settings', name: 'Settings', icon: 'gear-six', where: 'anywhere', group: 'On the dashboard', menu: 31, first: 50, words: 'preferences options theme dark',
      run: () => ctx.open('tools', 'settings') },
  ];
}

export function coreTools(ctx: PageContext): LoadedModule {
  return {
    def: { id: 'tools', name: 'Tools', icon: 'tools', folder: '', side: 'right', contract: CONTRACT, setup: () => {} },
    pages: [
      { id: 'capture', name: 'Capture', icon: 'plus', panel: CapturePanel, frame: 'own', place: 'centre' },
      { id: 'search', name: 'Search', icon: 'search', panel: SearchPanel, frame: 'own', place: 'centre', offShelf: true }, // on the dock
      { id: 'settings', name: 'Settings', icon: 'gear', panel: SettingsPanel, frame: 'own', offShelf: true }, // in the system strip
      { id: 'keys', name: 'Help', icon: 'question', panel: ShortcutsPanel, frame: 'own', place: 'centre', offShelf: true },
      { id: 'restore', name: 'Restore from a backup', icon: 'arrow-counter-clockwise', panel: RestorePanel, frame: 'own', place: 'centre', offShelf: true }, // Settings, the palette
      { id: 'reports', name: 'Reports', icon: 'list-checks', panel: ReportsPanel, frame: 'own', place: 'centre', offShelf: true }, // Help, Settings, the palette
    ],
    rituals: [], widgets: [], peeks: [], dockReminders: [], settingsSections: [], fills: [], actions: coreActions(ctx), background: [],
  };
}
