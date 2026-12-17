// Builds the one list of commands (core/commandList.ts) from the app as it is
// now: the core's tools, what the modules' roles give, and every page of every module.
// Read it inside a $derived (it follows overlay mode and which modules are on).

import type { Command } from '../../core/commandList';
import { loaded, pageCtx } from '../../boot.svelte';
import { openReportBox } from '../../platform/reports';
import { toggleHidden } from '../../state/fade.svelte';
import { toggleMonitor } from '../../state/placement.svelte';
import { setOverlayMode, ui, undoLast } from '../../state/ui.svelte';
import { toggleCompact } from '../../state/view.svelte';
import { settingsJump } from '../tools/settingsJump.svelte';

export function commands(): Command[] {
  const ctx = pageCtx;
  const focus = ctx.role('timer');
  const list: Command[] = [
    // From any app (global keys, src-tauri/src/lib.rs)
    { id: 'capture', name: 'Capture a line', icon: 'plus', keys: 'Ctrl+Alt+.', group: 'From any app', menu: 10, words: 'add write log new',
      run: () => ctx.open('tools', 'capture') },
    { id: 'report', name: 'Report a bug or idea', icon: 'pencil', keys: 'Ctrl+Alt+/', group: 'From any app', words: 'feedback problem screenshot',
      run: () => void openReportBox() },
    { id: 'hide', name: 'Hide the dashboard', icon: 'eye-slash', keys: 'Ctrl+Alt+H', group: 'From any app', menu: 30, words: 'show visibility',
      run: () => { ctx.close(); void toggleHidden(); } },
    ...(ui.monitors > 1
      ? [{ id: 'monitor', name: ui.onMain ? 'Back to the side monitor' : 'Move to the main monitor', icon: 'monitor-arrow-up', keys: 'Ctrl+Alt+M', group: 'From any app' as const, menu: 21, words: 'screen display switch type comfortable',
        run: () => void toggleMonitor() }]
      : []),
    // On the dashboard
    { id: 'search', name: 'Search', icon: 'magnifying-glass', keys: 'Ctrl+K', group: 'On the dashboard', menu: 11, words: 'find palette command',
      run: () => ctx.open('tools', 'search') },
    { id: 'undo', name: 'Undo the last change', icon: 'arrow-counter-clockwise', keys: 'Ctrl+Z', group: 'On the dashboard', words: 'back revert',
      run: () => void undoLast() },
    { id: 'reports', name: 'See reports', icon: 'list-checks', group: 'On the dashboard', words: 'bugs ideas feedback list export tick',
      run: () => ctx.open('tools', 'reports') },
    { id: 'restore', name: 'Restore from a backup', icon: 'arrow-counter-clockwise', group: 'On the dashboard', words: 'backup back up zip undo old version recover',
      run: () => ctx.open('tools', 'restore') },
    { id: 'help', name: 'Help and shortcuts', icon: 'question', keys: '?', group: 'On the dashboard', menu: 32, words: 'keys keyboard how',
      run: () => ctx.open('tools', 'keys') },
    { id: 'compact', name: ui.view === 'compact' ? 'Full: show everything' : 'Compact: just the clock', icon: ui.view === 'compact' ? 'arrows-out-simple' : 'arrows-in-simple', keys: 'Ctrl+Alt+C', group: 'From any app', menu: 19, words: 'small clock quiet mini minimize cards full home tidy',
      run: () => toggleCompact() },
    { id: 'overlay', name: 'Overlay mode', icon: 'stack', group: 'On the dashboard', menu: 20, on: ui.overlay, words: 'float on top game click through',
      run: () => setOverlayMode(!ui.overlay) },
    { id: 'settings', name: 'Settings', icon: 'gear-six', group: 'On the dashboard', menu: 31, words: 'preferences options theme dark',
      run: () => ctx.open('tools', 'settings') },
  ];
  if (focus) list.push({ id: 'focus', name: focus.open ? 'Hide the Focus card' : 'Focus', icon: 'timer', group: 'On the dashboard', menu: 12, words: 'pomodoro timer start',
    run: () => { ctx.close(); focus.toggle(); } });
  // The Calendar's three actions, until G3 moves them into the Calendar module (a temporary role).
  const calendars = ctx.role('outside-calendars');
  if (calendars) {
    list.push({ id: 'calendars-settings', name: 'Outside calendars…', icon: 'calendar-dots', group: 'On the dashboard', words: 'outlook google ical ics holidays work add link settings',
      run: () => { settingsJump.to = 'Calendar'; ctx.open('tools', 'settings'); } });
    if (calendars.count) list.push({ id: 'calendars-refresh', name: 'Refresh outside calendars', icon: 'arrows-clockwise', group: 'On the dashboard', words: 'outlook google ical sync fetch update reload',
      run: () => void calendars.refresh() });
    list.push({ id: 'calendar-journal', name: calendars.journalHidden ? 'Show the Journal on the Calendar' : 'Hide the Journal on the Calendar', icon: 'notebook', group: 'On the dashboard',
      words: 'journal filter chip only outside calendars work', run: () => void calendars.toggleJournal() });
  }
  if (ctx.has('journal', 'day')) list.push({ id: 'close-day', name: 'Close the day', icon: 'moon-stars', group: 'On the dashboard', words: 'evening ritual review',
    run: () => ctx.ritual('closeDay', { date: ctx.today }) });

  // Every page of every module: Enter opens its small sheet (or panel), Shift+Enter its full page.
  for (const module of loaded.modules) {
    if (module.def.id === 'tools') continue;
    for (const page of module.pages) {
      if (page.offShelf) continue;
      const sheet = module.peeks.some((p) => p.id === page.id);
      const full = page.full ? page.id : page.fullPage;
      list.push({
        id: `page:${module.def.id}:${page.id}`, name: `${module.def.name} · ${page.name}`, icon: page.icon, group: 'Pages',
        run: (wantFull) => {
          if (wantFull && full) ctx.openFull(full, undefined, undefined, module.def.id);
          else if (sheet) ctx.peek(module.def.id, page.id);
          else ctx.open(module.def.id, page.id);
        },
      });
    }
  }
  return list;
}

/** The quick menu: commands with a `menu` place, in order; a jump of 5 or more draws a line. */
export function menuItems(list: Command[]): Array<Command | 'line'> {
  const items = list.filter((c) => c.menu !== undefined).sort((a, b) => a.menu! - b.menu!);
  return items.flatMap((c, i) => (i > 0 && c.menu! - items[i - 1].menu! >= 5 ? ['line' as const, c] : [c]));
}
