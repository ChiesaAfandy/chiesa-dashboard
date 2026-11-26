<script lang="ts">
  import { captureSeed } from './features/tools/captureSeed.svelte';
  // The whole window: 1920 × 1080 on the side monitor.
  // Standalone mode draws the sky background; overlay mode is transparent and
  // lets clicks through wherever nothing is marked `data-hit`.
  import { onMount, untrack } from 'svelte';
  import { applyLayoutVars } from './core/rules/layout';
  import { boot, morph, openToday, pageCtx } from './boot.svelte';
  import Book from './features/book/Book.svelte';
  import Home from './features/home/Home.svelte';
  import ChooseVault from './features/shell/ChooseVault.svelte';
  import PanelHost from './features/shell/PanelHost.svelte';
  import ToolHost from './features/shell/ToolHost.svelte';
  import RitualHost from './features/shell/RitualHost.svelte';
  import { setOverlay, watchHitRects } from './platform/overlay';
  import { comeBack } from './state/fade.svelte';
  import { setTyping } from './platform/native';
  import ReminderCard from './features/home/ReminderCard.svelte';
  import NotSaved from './features/shell/NotSaved.svelte';
  import { device, settings } from './state/settings.svelte';
  import { timeFormat } from './core/rules/showtime.svelte';
  import { clock } from './state/clock.svelte';
  import { back, dismissPress, report, ui, undoLast } from './state/ui.svelte';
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
    if (!ui.overlay) untrack(comeBack); // never stay hidden outside overlay mode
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
    // Ctrl+K: Search on Home (the Full page has its own bar for it).
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k' && ui.stage === 'ready' && !ui.book) {
      event.preventDefault();
      pageCtx.open('tools', 'search');
    }
  }

  // Light dismiss (core/rules/surfaces.ts): a press closes the light surfaces it
  // isn't in. Surfaces mark their root with data-surface, cards with data-module
  // (a press on the card that opened a peek keeps it); toasts and menus that handle
  // themselves are data-neutral. The press then does its normal job.
  // In overlay mode a click on the app behind arrives as "clicked-through" (boot.svelte.ts).
  // Ambient mode: the first press on the clock or the pill only brings the dashboard back.
  let swallowClick = false;
  function onclickcapture(event: MouseEvent) {
    if (!swallowClick) return;
    swallowClick = false;
    event.preventDefault();
    event.stopPropagation();
  }

  function onpress(event: PointerEvent) {
    if (event.button !== 0) return;
    if (ui.faded) {
      comeBack();
      swallowClick = true;
      return;
    }
    const target = event.target as Element | null;
    if (!target?.closest || target.closest('[data-neutral]')) return;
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
    dismissPress(inside, modules, sides);
  }

  // One time format everywhere (audit R4c 7): the 12/24-hour setting reaches every list.
  $effect(() => { timeFormat.hour24 = !!settings.clock.hour24; });

  // Home's zones as CSS variables (core/rules/layout.ts, docs/05-rules.md in the project folder).
  applyLayoutVars();

  // It fits any monitor (compass §11 rule 6): the screen is designed at 1920 × 1080 CSS px;
  // with Windows scaling (125 %…) or another resolution the whole stage is zoomed to fit,
  // so nothing is cut off. Rust re-places the window when monitors change.
  let viewport = $state({ w: window.innerWidth, h: window.innerHeight });
  const fit = $derived(Math.min(viewport.w / 1920, viewport.h / 1080));
  // A monitor that isn't 16:9 (2560 × 1440 above a taskbar, an ultrawide): the stage grows to the
  // window's shape instead of leaving a strip uncovered (report 26 Nov). Things pinned to the right
  // stay at the right edge, the centre shifts to the middle.
  const stage = $derived({ w: Math.max(1920, viewport.w / fit), h: Math.max(1080, viewport.h / fit) });
</script>

<svelte:window {onkeydown} onpointerdowncapture={onpress} onclickcapture={onclickcapture} onresize={() => (viewport = { w: window.innerWidth, h: window.innerHeight })} />

<main class:overlay={ui.overlay} class:faded={ui.faded} class:hidden={ui.overlay && ui.hidden} style:zoom={fit} style:width="{stage.w}px" style:height="{stage.h}px" style:--stage-shift="{(stage.w - 1920) / 2}px">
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
  main > :global(*) { transition: opacity 400ms ease-out, scale 400ms ease-out; }
  /* Stepped back (state/fade; Figma "R4c+ · App audit" Q2 B): after a click on the app behind
     everything dims and shrinks a little, clicks go behind; the clock and the pill shrink
     into their corner. Back after a few seconds or when you rest on the clock. */
  main.faded > :global(*:not([data-ambient])) { opacity: 0.28; scale: 0.97; transition-duration: 200ms; pointer-events: none; }
  main > :global([data-ambient]) { transition: opacity 400ms ease-out, transform 400ms ease-out; transform-origin: left bottom; }
  main.faded > :global([data-ambient]) { opacity: 0.9; transform: scale(0.82); }
  /* Hidden (Q2 A): only the Show key stays (the Hide key of the system strip). */
  /* A page with its own frame (Settings, the Calendar and Focus sheets) sits in a display: contents
     wrapper, which has no box, so opacity on it does nothing: fade its children instead (22 Nov). */
  main.faded > :global([data-frame='own'] > *) { opacity: 0.28; scale: 0.97; transition-duration: 200ms; pointer-events: none; }
  main.hidden > :global(*), main.hidden > :global([data-frame='own'] > *) { opacity: 0; pointer-events: none; transition-duration: 160ms; }
  main.hidden > :global(.strip) { opacity: 0.75; pointer-events: auto; }
  main.hidden :global(.strip .key:not([data-show-key])) { visibility: hidden; }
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
