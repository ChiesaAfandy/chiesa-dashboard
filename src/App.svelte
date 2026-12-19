<script lang="ts">
  import { noteInput } from './state/events.svelte';
  import { captureSeed } from './features/tools/captureSeed.svelte';
  // The whole window: 1920 × 1080 on the side monitor.
  // Standalone mode draws the sky background; overlay mode is transparent and
  // lets clicks through wherever nothing is marked `data-hit`.
  import { onMount, untrack } from 'svelte';
  import { applyLayoutVars } from './core/rules/layout';
  import { boot } from './boot.svelte';
  import { pageCtx } from './features/shell/context.svelte';
  import { morph, pressDuringMorph, sheetToFull } from './features/shell/navigate.svelte';
  import { openToday } from './state/journal.svelte';
  import Book from './features/book/Book.svelte';
  import Home from './features/home/Home.svelte';
  import ChooseVault from './features/shell/ChooseVault.svelte';
  import PanelHost from './features/shell/PanelHost.svelte';
  import ToolHost from './features/shell/ToolHost.svelte';
  import RitualHost from './features/shell/RitualHost.svelte';
  import { setOverlay, setScrimRule, watchHitRects } from './platform/overlay';
  import { foldRow, forgetClickBehind, pressedDashboard, toFull } from './state/view.svelte';
  import ShowKey from './features/home/ShowKey.svelte';
  import { setTyping } from './platform/native';
  import ReminderCard from './features/home/ReminderCard.svelte';
  import NotSaved from './features/shell/NotSaved.svelte';
  import { device, settings } from './state/settings.svelte';
  import { timeFormat } from './core/dates/showtime.svelte';
  import { clock } from './state/clock.svelte';
  import { back, dismissPress, pressWouldClose, report, ui, undoLast } from './state/ui.svelte';
  import Problem from './ui/Problem.svelte';
  import Toast from './ui/Toast.svelte';
  import ContextMenu from './features/shell/ContextMenu.svelte';
  import SystemStrip from './features/home/SystemStrip.svelte';
  import Tooltips from './ui/Tooltips.svelte';

  onMount(() => {
    // Errors outside rendering (timers, clicks, file reads) land on screen too.
    const onerror = (event: ErrorEvent) => report(event.error ?? event.message);
    const onrejection = (event: PromiseRejectionEvent) => report(event.reason);
    window.addEventListener('error', onerror);
    window.addEventListener('unhandledrejection', onrejection);
    // Overlay mode never takes the keyboard from the game, except while you type in a field.
    const typing = (event: FocusEvent) => {
      const field = (event.target as HTMLElement).closest?.('input, textarea, [contenteditable]');
      if (ui.overlay && field) void setTyping(event.type === 'focusin');
    };
    window.addEventListener('focusin', typing);
    window.addEventListener('focusout', typing);
    void boot();
    const stopHits = watchHitRects();
    return () => {
      window.removeEventListener('error', onerror);
      window.removeEventListener('unhandledrejection', onrejection);
      window.removeEventListener('focusin', typing);
      window.removeEventListener('focusout', typing);
      stopHits();
    };
  });

  $effect(() => {
    void setOverlay(ui.overlay);
  });
  // A press outside an open sheet only closes it (overlay: it doesn't also reach the app behind).
  setScrimRule(pressWouldClose);
  // Compact (core/rules/view.ts; Chiesa 2 Dec 22.44–49): only the small clock and the Full key
  // bring Full back. A sheet that opens shows as its full page (closing it comes back to Compact);
  // tools (Search, Capture), Settings, rituals, full pages and the Focus card open over Compact. Only the
  // add line and Welcome, which live on Full's cards, still need Full.
  $effect(() => {
    if (ui.view !== 'compact') return;
    // Focus keeps its sheet and panel in Compact (a quick look, Chiesa 3 Dec 00.01).
    const notFocus = (id: string | null | undefined) => !!id && id.split(':')[0] !== 'focus';
    const lanes = [ui.lanes.left, ui.lanes.right];
    const sheet = lanes.some((l) => notFocus(l.quick) || notFocus(l.panel?.module));
    // A panel with no full page (Settings, Reports) opens over Compact as it is; a small sheet
    // with none needs its card, so Full.
    const peek = lanes.some((l) => notFocus(l.quick));
    if (sheet) untrack(() => { if (!sheetToFull() && peek) toFull(); });
    else if (ui.adding || ui.welcome) untrack(toFull);
  });
  $effect(() => {
    document.documentElement.classList.toggle('reduce-motion', device.reduceMotion);
  });

  // When the clock passes the day start (04:00), turn to the new day's page.
  $effect(() => {
    clock.now;
    if (ui.stage === 'ready') void openToday();
  });

  // Starting normally takes a moment; after 4 s say what it is waiting on.
  let slow = $state(false);
  onMount(() => {
    const timer = setTimeout(() => (slow = true), 4000);
    return () => clearTimeout(timer);
  });

  function onkeydown(event: KeyboardEvent) {
    noteInput('key'); // the event log's `how` (G7)
    if (event.key === 'Escape' && foldRow()) {
      event.preventDefault(); // Compact's row of keys folds first
      return;
    }
    if (event.key === 'Escape') {
      // From a full page opened from a peek or panel, Esc steps back to them (shrinking into place).
      const stepBack = !!ui.book?.back && !ui.welcome && !ui.adding && !ui.ritual;
      if (stepBack) morph(() => void back());
      if (stepBack || back()) event.preventDefault();
    }
    // ?: every shortcut (not while typing).
    const typing = (event.target as Element | null)?.closest?.('input, textarea, select, [contenteditable="true"]');
    if (event.key === '?' && !typing && ui.stage === 'ready' && !event.ctrlKey && !event.altKey) {
      event.preventDefault();
      pageCtx.open('tools', 'keys');
    }
    // Ctrl+Z: undo the last change (only when the dashboard has the keyboard, and not
    // while typing, where Ctrl+Z undoes the text). The toast says what was undone.
    if ((event.ctrlKey || event.metaKey) && !event.shiftKey && event.key.toLowerCase() === 'z' && !typing && ui.stage === 'ready') {
      event.preventDefault();
      void undoLast();
    }
    // Type to capture (R5): a letter typed on Home while nothing has the keyboard opens
    // Capture with that letter in it. Not on the full page (it has its own bar), not while
    // something else is open in the middle, not on a focused row (its own keys: Space, E, T…).
    const free = document.activeElement === document.body || document.activeElement === null || document.activeElement?.tagName === 'MAIN';
    if (free && !typing && ui.stage === 'ready' && !ui.book && !ui.tool && !ui.ritual && !ui.welcome && !ui.adding
      && event.key.length === 1 && event.key !== '?' && event.key !== ' ' && !event.ctrlKey && !event.altKey && !event.metaKey) {
      event.preventDefault();
      captureSeed.text = event.key;
      pageCtx.open('tools', 'capture');
    }
    // Ctrl+K: Search on Home (the Full page has its own bar for it). A second Ctrl+K closes it
    // (foundation B6.6: what opens something closes it; Chiesa's report 18 Dec).
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k' && ui.stage === 'ready' && !ui.book) {
      event.preventDefault();
      if (ui.tool?.module === 'tools' && ui.tool.page === 'search') ui.tool = null; // only Search: never a ritual under it
      else pageCtx.open('tools', 'search');
    }
  }

  // Light dismiss (core/rules/surfaces.ts): a press closes the light surfaces it
  // isn't in. Surfaces mark their root with data-surface, cards with data-module
  // (a press on the card that opened a peek keeps it); toasts and menus that handle
  // themselves are data-neutral. The press then does its normal job.
  // In overlay mode a click on the app behind arrives as "clicked-through" (boot.svelte.ts).
  function onpress(event: PointerEvent) {
    noteInput('click');
    if (event.button !== 0) return;
    const target = event.target as Element | null;
    if (!target?.closest) return;
    pressedDashboard();
    // Pressed while a sheet was still growing: the press hit the animation, not the page. It does
    // nothing (above all, it isn't a press on empty space); the animation ends so the next one lands.
    if (target === document.documentElement && pressDuringMorph()) return;
    // Compact's row of keys folds on a press anywhere but on it (the press still does its job).
    const folded = !target.closest('.strip') && foldRow();
    if (target.closest('[data-neutral]')) {
      if (folded) forgetClickBehind();
      return;
    }
    const inside = new Set<string>();
    const modules = new Set<string>();
    const sides = new Set<'left' | 'right'>();
    for (let node: Element | null = target; node; node = node.parentElement) {
      node.getAttribute('data-surface')?.split(' ').forEach((id) => inside.add(id));
      const module = node.getAttribute('data-module');
      if (module) modules.add(module);
      const side = node.getAttribute('data-side');
      if (side === 'left' || side === 'right') sides.add(side);
    }
    // Empty space (nothing of the dashboard under the press; in overlay mode the cover catches
    // the click meant for the app behind): the Focus card closes too.
    const bare = !target.closest('[data-hit], [data-surface], [data-module], button, a, input, textarea, select, label, [role], [tabindex]');
    // A press that closed something resets the count of clicks behind (core/rules/view.ts).
    if (dismissPress(inside, modules, sides, bare) > 0 || folded) forgetClickBehind();
  }

  // One time format everywhere (audit R4c 7): the 12/24-hour setting reaches every list.
  $effect(() => { timeFormat.hour24 = !!settings.clock.hour24; });

  // Home's zones as CSS variables (core/rules/layout.ts, docs/foundation.md).
  applyLayoutVars();

  // It fits any monitor (foundation F5): the screen is designed at 1920 × 1080 CSS px;
  // with Windows scaling (125 %…) or another resolution the whole stage is zoomed to fit,
  // so nothing is cut off. Rust re-places the window when monitors change.
  let viewport = $state({ w: window.innerWidth, h: window.innerHeight });
  const fit = $derived(Math.min(viewport.w / 1920, viewport.h / 1080));
  // A monitor that isn't 16:9 (2560 × 1440 above a taskbar, an ultrawide): the stage grows to the
  // window's shape instead of leaving a strip uncovered (report 26 Nov). Things pinned to the right
  // stay at the right edge, the centre shifts to the middle.
  const stage = $derived({ w: Math.max(1920, viewport.w / fit), h: Math.max(1080, viewport.h / fit) });
</script>

<svelte:window {onkeydown} onpointerdowncapture={onpress} onresize={() => (viewport = { w: window.innerWidth, h: window.innerHeight })} />

<main class:overlay={ui.overlay} class:hidden={ui.overlay && ui.hidden} style:zoom={fit} style:width="{stage.w}px" style:height="{stage.h}px" style:--stage-shift="{(stage.w - 1920) / 2}px">
  {#if ui.stage === null && slow}
    <p class="starting" data-hit>Still starting… waiting on {ui.starting}.</p>
  {/if}
  {#if ui.stage === 'vault'}
    <ChooseVault />
  {:else if ui.stage === 'ready'}
    <!-- A page that throws while drawing shows its error instead of blanking the window. -->
    <svelte:boundary onerror={(error) => report(error)}>
      {#if ui.book}
        <Book />
      {:else}
        <Home />
        <PanelHost side="left" />
        <PanelHost side="right" />
        <ToolHost />
      {/if}
      <SystemStrip />
      {#if ui.overlay && ui.hidden}<ShowKey />{/if}
      <RitualHost />
      <ReminderCard />
      <NotSaved />
      <Toast />
      <ContextMenu />
      <Tooltips />
      {#snippet failed(_error, reset)}
        <Problem text={ui.problem ?? 'Unknown error'} fatal onclose={() => { ui.problem = null; ui.book = null; reset(); }} />
      {/snippet}
    </svelte:boundary>
  {/if}
  {#if ui.stage === 'failed'}
    <Problem text={ui.problem ?? 'Unknown error'} fatal />
  {:else if ui.problem && ui.stage === 'ready'}
    <Problem text={ui.problem} onclose={() => (ui.problem = null)} />
  {/if}
</main>

<style>
  main {
    position: fixed;
    inset: 0;
    width: 1920px;
    height: 1080px;
    background: var(--surface-wash);
  }
  main.overlay { background: transparent; }
  main > :global(*) { transition: opacity 160ms ease-out; }
  /* Hidden (2 Dec, round 3): only the Show key stays, bottom left. A page with its own frame
     (Settings, the Calendar and Focus sheets) sits in a display: contents wrapper, which has no
     box, so opacity on it does nothing: hide its children instead (22 Nov). */
  main.hidden > :global(*:not(.show-key)), main.hidden > :global([data-frame='own'] > *) { opacity: 0; pointer-events: none; }
  @media (prefers-reduced-motion: reduce) { main > :global(*) { transition: none !important; } }
  .starting {
    position: absolute;
    left: 50%;
    top: 50%;
    transform: translate(-50%, -50%);
    margin: 0;
    padding: 10px 18px;
    font-size: 15px;
    color: var(--ink-secondary);
    background: var(--surface-glass);
    border-radius: 16px;
  }
</style>
