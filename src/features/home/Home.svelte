<script lang="ts">
  import { restOnAmbient } from '../../state/fade.svelte';
  // Home: what is always on screen. Two columns of widgets: left (the date
  // first, then the Journal's Today card) and right (the Calendar's week).
  // Each widget has a side (Settings → Home layout); a module's peek opens
  // under its widget. The clock corner, and the dock. Modules fill the slots;
  // with a module off its parts are simply not here.
  import { loaded, pageCtx, panelSide } from '../../boot.svelte';
  import { LEFT_BOTTOM, TOP } from '../../core/rules/layout';
  import { ui } from '../../state/ui.svelte';
  import Diamond from '../../ui/Diamond.svelte';
  import Icon from '../../ui/Icon.svelte';
  import Clock from './Clock.svelte';
  import Dock from './Dock.svelte';
  import Header from './Header.svelte';
  import SystemStrip from './SystemStrip.svelte';
  import NextChip from './NextChip.svelte';
  import Peek from './Peek.svelte';
  import Welcome from './Welcome.svelte';
  import { device } from '../../state/settings.svelte';
  const widgets = $derived(
    loaded.modules.flatMap((m) => m.widgets.filter((w) => !w.shown || w.shown()).map((w) => ({ ...w, module: m.def.id, side: device.widgetSides[w.id] ?? w.side }))),
  );
  // The open peek sits on its module's side, under its widget; the other widgets on that side step aside
  // (the Focus peek takes the Today card's place).
  // Each side is a lane (state/ui.svelte.ts) with its own peek or panel.
  const peekOf = (side: 'left' | 'right') => ui.lanes[side].quick?.split(':')[0];
  const onSide = (side: 'left' | 'right') => {
    const peek = peekOf(side);
    return widgets.filter((w) => w.side === side && !(peek && w.module !== peek && widgets.some((x) => x.module === peek && x.side === side)));
  };
  // Widgets docked by the clock (the Focus card) leave the column; the peek of their module opens above them.
  const docked = $derived(widgets.filter((w) => w.dock === 'clock' && w.side === 'left'));
  const peekDocked = $derived(docked.some((w) => w.module === peekOf('left')));
  const left = $derived(onSide('left').filter((w) => w.dock !== 'clock'));
  // The column ends 20 px above the docked card, so a peek in it gets shorter instead of running under the card.
  let dockHeight = $state(0);
  // Rule: the left column ends above the clock corner (LEFT_BOTTOM), and above a card docked by the clock.
  const columnRoom = $derived(LEFT_BOTTOM - TOP - (docked.length && !peekDocked ? dockHeight + 20 : 0));
  // The picked day only lasts while both sides are open.
  $effect(() => {
    if (!(ui.lanes.left.quick || ui.lanes.left.panel) || !(ui.lanes.right.quick || ui.lanes.right.panel)) ui.day = null;
  });
  const right = $derived(onSide('right'));
  const focusCard = $derived(pageCtx.ask('focusCard'));
  // An open Panel covers a column (or none): see panelSide in boot.
  // A panel covers its side's widgets (a Focus panel over Top 3 too); panelSide is null when it covers nothing.
  const covered = (side: 'left' | 'right') => panelSide(ui.lanes[side].panel) === side;
  // The Focus diamond by the clock belongs to Tools: there only while Tools is on.
  const hasFocus = $derived(!!focusCard);
</script>

<div class="column" data-side="left" class:covered={covered('left')} style:max-height="{columnRoom}px">
  {#if !widgets.some((w) => w.id === 'journal.today')}<Header />{/if}<!-- the Today card carries the date now; Header is the fallback with the Journal off -->
  {#each left as w (w.id)}<div data-module={w.id.split('.')[0]}><w.component ctx={pageCtx} /></div>{/each}
  {#if !peekDocked}<Peek side="left" />{/if}
</div>
{#if docked.length}
  <div class="by-clock" data-side="left" class:covered={covered('left')} bind:clientHeight={dockHeight}>
    {#if peekDocked}<Peek side="left" />{/if}
    {#each docked as w (w.id)}<div data-module={w.id.split('.')[0]}><w.component ctx={pageCtx} /></div>{/each}
  </div>
{/if}
{#if right.length || ui.lanes.right.quick}
  <div class="column right" data-side="right" class:covered={covered('right')}>
    {#each right as w (w.id)}<div data-module={w.id.split('.')[0]}><w.component ctx={pageCtx} /></div>{/each}
    <Peek side="right" />
  </div>
{/if}

<div class="clock" data-ambient role="presentation" onpointerenter={() => restOnAmbient(true)} onpointerleave={() => restOnAmbient(false)}><Clock /></div>
{#if hasFocus}
  <div class="focus">
    <Diamond size={76} label="Focus" title="Focus" tone={focusCard?.open ? "soft" : "glass"} onclick={() => focusCard?.toggle()}><Icon name="clock" size={18} /></Diamond>
  </div>
{/if}
<div class="next" data-ambient role="presentation" onpointerenter={() => restOnAmbient(true)} onpointerleave={() => restOnAmbient(false)}><NextChip /></div>

<Dock />
<SystemStrip />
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
  .column > :global(*:not(.quick)) { flex: none; }
  .column.covered { visibility: hidden; }
  .clock { position: absolute; left: var(--zone-clock-x); top: var(--zone-clock-y); }
  /* Grows up from the clock: its bottom sits on the left side's bottom line, 20 px above the clock. */
  .by-clock { position: absolute; left: var(--zone-edge); bottom: calc(100% - var(--zone-left-bottom)); width: var(--zone-column-width); display: flex; flex-direction: column; gap: var(--space-5); }
  .by-clock.covered { visibility: hidden; }
  .focus { position: absolute; left: 248px; top: 808px; }
  .next { position: absolute; left: 252px; top: 1016px; }
</style>
