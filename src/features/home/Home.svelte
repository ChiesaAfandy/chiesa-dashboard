<script lang="ts">
  // Home: what is always on screen. Two columns of widgets: left (the date
  // first, then the Journal's Today card) and right (the Calendar's week).
  // Each widget has a side (Settings → Home layout); a module's peek opens
  // under its widget. The clock corner, and the dock. Modules fill the slots;
  // with a module off its parts are simply not here.
  import { pageCtx } from '../shell/context.svelte';
  import { panelSide } from '../shell/navigate.svelte';
  import { loaded } from '../../state/modules.svelte';
  import { GAP, LEFT_BOTTOM, RIGHT_BOTTOM, TOP } from '../../core/rules/layout';
  import { registerPinned, ui } from '../../state/ui.svelte';
  import Diamond from '../../ui/Diamond.svelte';
  import Icon from '../../ui/Icon.svelte';
  import Clock from './Clock.svelte';
  import Dock from './Dock.svelte';
  import Header from './Header.svelte';
    import NextChip from './NextChip.svelte';
  import Peek from './Peek.svelte';
  import Welcome from './Welcome.svelte';
  import { device } from '../../state/settings.svelte';
  import { toFull } from '../../state/view.svelte';
  const widgets = $derived(
    loaded.modules.flatMap((m) => m.widgets.filter((w) => !w.shown || w.shown()).map((w) => ({ ...w, module: m.def.id, side: device.widgetSides[w.id] ?? w.side }))),
  );
  // Sheets float (R3 Sheet decision A, audit E6): a module's small sheet drops from its
  // own card and floats over what is below it; no card ever moves or steps aside.
  // It ends above the clock corner (left) or the system strip (right). The Focus card
  // lives in its fixed spot by the clock, so its sheet rises from the card instead.
  // Each side is a lane (state/ui.svelte.ts) with its own sheet or panel.
  const peekOf = (side: 'left' | 'right') => ui.lanes[side].quick?.split(':')[0];
  const docked = $derived(widgets.filter((w) => w.dock === 'clock' && w.side === 'left'));
  const left = $derived(widgets.filter((w) => w.side === 'left' && w.dock !== 'clock'));
  const right = $derived(widgets.filter((w) => w.side === 'right'));
  /** Where a side's sheet hangs: under its module's card in the column, above it by the clock, or (no card) from the top. */
  const anchor = (side: 'left' | 'right') => {
    const module = peekOf(side);
    if (!module) return null;
    if (side === 'left' && docked.some((w) => w.module === module)) return 'clock';
    return (side === 'left' ? left : right).find((w) => w.module === module)?.id ?? 'top';
  };
  // Measured cards (their wrappers), so a sheet knows how much room is under or above it.
  const cards: Record<string, HTMLElement> = $state({});
  let dockHeight = $state(0);
  // A left sheet also stops above the Focus card's spot: the card keeps its place and stays usable.
  const bottomOf = (side: 'left' | 'right') => (side === 'left' ? LEFT_BOTTOM - (docked.length ? dockHeight + GAP : 0) : RIGHT_BOTTOM);
  function roomUnder(side: 'left' | 'right', id: string) {
    const el = cards[id];
    return el ? bottomOf(side) - (TOP + el.offsetTop + el.offsetHeight + GAP) : 0;
  }
  const roomAboveClock = $derived(LEFT_BOTTOM - dockHeight - GAP - TOP);
  // The picked day only lasts while both sides are open.
  $effect(() => {
    if (!(ui.lanes.left.quick || ui.lanes.left.panel) || !(ui.lanes.right.quick || ui.lanes.right.panel)) ui.day = null;
  });
  // The timer's card (the "timer" role, B3): the diamond by the clock opens it.
  const focusCard = $derived(pageCtx.role('timer'));
  const calendarView = $derived(pageCtx.role('calendar-view'));
  // An open Panel covers a column (or none): see panelSide in boot.
  // A panel covers its side's widgets (a Focus panel over Top 3 too); panelSide is null when it covers nothing.
  const covered = (side: 'left' | 'right') => panelSide(ui.lanes[side].panel) === side;
  // The Focus diamond by the clock belongs to Tools: there only while Tools is on.
  const hasFocus = $derived(!!focusCard);
  // Compact (core/rules/view.ts): no cards, a small clock with the Focus key beside it, the pill.
  // The Focus card still opens (a small alarm clock is useful in Compact too).
  const compact = $derived(ui.view === 'compact');
  // The Focus card is a pinned surface: Esc (when it's on top) or ✕ closes it, a press outside doesn't.
  $effect(() => registerPinned('focus', { open: () => !!pageCtx.role('timer')?.open, close: () => { const card = pageCtx.role('timer'); if (card?.open) card.toggle(); } }));
</script>

{#snippet column(side: 'left' | 'right', list: typeof widgets)}
  {#each list as w (w.id)}
    <div class="card-slot" data-module={w.id.split('.')[0]} bind:this={cards[w.id]}>
      <w.component ctx={pageCtx} />
      {#if anchor(side) === w.id}<div class="sheet under"><Peek {side} room={roomUnder(side, w.id)} /></div>{/if}
    </div>
  {/each}
  {#if anchor(side) === 'top'}<div class="sheet top"><Peek {side} room={bottomOf(side) - TOP} /></div>{/if}
{/snippet}

{#if !compact}
<div class="column" data-side="left" class:covered={covered('left')} class:raised={!!peekOf('left') && anchor('left') !== 'clock'} style:max-height="{LEFT_BOTTOM - TOP}px">
  {#if !widgets.some((w) => w.id === 'journal.today')}<Header />{/if}<!-- the Today card carries the date now; Header is the fallback with the Journal off -->
  {@render column('left', left)}
</div>
{/if}
{#if docked.length && (!compact || focusCard?.open)}
  <div class="by-clock" class:compact data-side="left" class:covered={covered('left')} class:raised={anchor('left') === 'clock'} bind:clientHeight={dockHeight}>
    {#each docked as w (w.id)}<div class="card-slot" data-module={w.id.split('.')[0]}><w.component ctx={pageCtx} /></div>{/each}
    {#if anchor('left') === 'clock'}<div class="sheet above"><Peek side="left" room={roomAboveClock} /></div>{/if}
  </div>
{/if}
{#if !compact && (right.length || ui.lanes.right.quick)}
  <div class="column right" data-side="right" class:covered={covered('right')} class:raised={!!peekOf('right')}>
    {@render column('right', right)}
  </div>
{/if}

<!-- Compact: a click on the small clock brings Full back, like Home and the Full key (Chiesa 2 Dec 22.39).
     While Focus runs it opens the Focus card, as in Full. -->
<!-- In Full the clock is the calendar view's own key (data-module): a press on it keeps that view open, so its click can close it. -->
<div class="clock" class:compact data-module={compact ? undefined : calendarView?.module}><Clock size={compact ? 144 : 240} {compact} onopen={compact ? toFull : undefined} title={compact ? 'Full: everything back' : undefined} /></div>
{#if hasFocus}
  <div class="focus" class:compact>
    <Diamond size={compact ? 44 : 72} keycap label={compact ? undefined : 'Focus'} title="Focus" tone={focusCard?.open ? 'soft' : 'glass'} pressed={!!focusCard?.open} onclick={() => focusCard?.toggle()}><Icon name="timer" size={compact ? 16 : 18} weight="bold" /></Diamond>
  </div>
{/if}
<div class="next" class:compact><NextChip /></div>

<Dock />
<Welcome />

<style>
  .column {
    position: absolute;
    left: var(--zone-edge);
    top: var(--zone-top);
    width: var(--zone-column-width);
    max-height: calc(100% - 2 * var(--zone-top));
    display: flex;
    flex-direction: column;
    gap: var(--space-5);
  }
  .column.right { left: auto; right: var(--zone-edge); max-height: calc(var(--zone-right-bottom) - var(--zone-top)); }
  .column > :global(*) { flex: none; }
  /* A floating sheet: as wide as its column, over the cards below (or above, by the clock), with its own shadow. */
  .card-slot { position: relative; }
  .raised { z-index: 3; }
  .sheet { position: absolute; left: 0; right: 0; }
  .sheet.under { top: calc(100% + var(--zone-gap)); }
  .sheet.above { bottom: calc(100% + var(--zone-gap)); }
  .sheet.top { top: 0; }
  .column.covered { visibility: hidden; }
  .clock { position: absolute; left: var(--zone-clock-x); top: var(--zone-clock-y); }
  /* Grows up from the clock: its bottom sits on the left side's bottom line, 20 px above the clock. */
  .by-clock { position: absolute; left: var(--zone-edge); bottom: calc(100% - var(--zone-left-bottom)); width: var(--zone-column-width); display: flex; flex-direction: column; gap: var(--space-5); }
  .by-clock.covered { visibility: hidden; }
  .focus { position: absolute; left: 250px; top: 808px; }
  .next { position: absolute; left: 252px; top: 1016px; }
  /* Compact (Figma page 4, round 3): the small clock in the corner, Focus on its shoulder, the pill beside it. */
  .clock.compact { left: 24px; top: auto; bottom: 24px; }
  .by-clock.compact { bottom: 204px; } /* the Focus card, just above the small clock and its key */
  .focus.compact { left: 146px; top: auto; bottom: 140px; }
  .next.compact { left: 172px; top: auto; bottom: 24px; }
  .next.compact :global(.soon) { display: none; }
</style>
