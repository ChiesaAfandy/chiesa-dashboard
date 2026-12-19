// Messages from Windows (Tauri events): the tray, Hidden, the Compact key, clicks on the app behind, and the
// small Capture and Report windows. Set up once at start, before the journal folder is known.
import { emitTo, listen } from '@tauri-apps/api/event';
import type { CaptureRoute, PageContext } from '../../core/modules';
import { journalDate } from '../../core/dates/time';
import { undoReport } from '../../platform/reports';
import { run } from '../../state/commands.svelte';
import { setHidden, toggleHidden } from '../../state/fade.svelte';
import { focusApi } from '../../state/focus.svelte';
import { settings } from '../../state/settings.svelte';
import { dismissPress, setOverlayMode, showUndoable, ui } from '../../state/ui.svelte';
import { vault } from '../../state/vault.svelte';
import { foldRow, onClickBehind, toggleCompact } from '../../state/view.svelte';

/** What the dashboard shows right now, in words (for reports). */
function onScreen(ctx: PageContext): string {
  const side = (s: 'left' | 'right') => ui.lanes[s].panel ? `${ui.lanes[s].panel!.module}:${ui.lanes[s].panel!.page} panel` : ui.lanes[s].quick ? `${ui.lanes[s].quick} peek` : null;
  // A full page with no module is the day page's (its module is asked, never named: B1.2).
  const bookModule = () => ui.book?.module ?? ctx.role('day-page')?.module ?? '?';
  const parts = [
    ui.book ? `full page ${bookModule()}:${ui.book.page}${ui.book.ritual ? ` (${ui.book.ritual})` : ''}` : 'Home',
    side('left') && `left: ${side('left')}`,
    side('right') && `right: ${side('right')}`,
    ui.tool && `tool: ${ui.tool.module}:${ui.tool.page}`,
    ui.ritual && `ritual: ${ui.ritual.id}`,
    focusApi.state.phase !== 'idle' && `focus: ${focusApi.state.phase}`,
    ui.menuOpen && 'menu open',
    ui.view === 'compact' && (ui.autoCompact ? 'compact (from clicks behind)' : 'compact'),
    ui.overlay && 'overlay on',
  ];
  return parts.filter(Boolean).join(', ');
}

/** Listens to Windows (the installed app only). */
export function listenToWindows(ctx: PageContext): void {
  void listen('toggle-overlay', () => setOverlayMode(!ui.overlay)); // from the tray menu
  // Hidden (foundation B5.8): Rust owns the toggle (Hide key, tray, Ctrl+Alt+H, closing the window).
  void listen<boolean>('hidden-changed', ({ payload }) => setHidden(payload));
  void listen('open-settings', () => ctx.open('tools', 'settings')); // tray → Settings…
  // Ctrl+Alt+C from any app: Compact ⇄ Full. Hidden: it shows the dashboard first, as it was.
  void listen('toggle-compact', () => (ui.hidden ? void toggleHidden() : toggleCompact()));
  // Overlay: a click went to the app behind (core/rules/view.ts): two of them step into Compact for a moment.
  void listen('clicked-through', () => {
    // Fold Compact's row and close what's open first: a click that closed something never counts.
    const closed = foldRow() || dismissPress(undefined, undefined, undefined, true) > 0; // the app behind: the Focus card closes too
    onClickBehind(closed);
  });
  // The small Capture window (Ctrl+Alt+.) only draws the box. It asks here
  // where a line would go (the modules decide), and sends it here to be
  // written (with Undo in the toast).
  void listen('capture-hello', () => void emitTo('capture', 'capture-context', { today: vault.today || journalDate(new Date(), settings.clock), tags: settings.tags }));
  // The Report box (Ctrl+Alt+/) asks what is on screen, so each report says where it happened.
  void listen('report-hello', () => void emitTo('report', 'report-context', { screen: onScreen(ctx) }));
  void listen<{ open: number; list: string; head: string }>('report-saved', ({ payload }) =>
    showUndoable(
      `Report saved · ${payload.open} open`,
      async () => void (await undoReport(payload.head)),
      // Open shows the report list in the app (report 27 Nov), not the Markdown file.
      { label: 'Open', run: () => ctx.open('tools', 'reports') },
      'Report saved', // "2 open" is out of date once it's undone (08, 14 Dec)
    ),
  );
  void listen<{ text: string; mark: string; ask: number }>('capture-route', ({ payload }) => {
    const route = ui.stage === 'ready' ? ctx.routeCapture(payload.text, { mark: payload.mark as never }) : null;
    void emitTo('capture', 'capture-routed', { ask: payload.ask, route });
  });
  void listen<{ text: string; mark: string }>('capture', ({ payload }) => {
    const route: CaptureRoute | null = ui.stage === 'ready' ? ctx.routeCapture(payload.text, { mark: payload.mark as never }) : null;
    if (route?.body) void run(route.name, route.params);
  });
}
