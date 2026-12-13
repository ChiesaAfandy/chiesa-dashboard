<script lang="ts">
  // Home: what is always on screen. Two columns of widgets: left (the date
  // first, then the Journal's Today card) and right (the Calendar's week).
  // Each widget has a side (Settings → Home layout); a module's peek opens
  // under its widget. The clock corner, and the dock. Modules fill the slots;
  // with a module off its parts are simply not here.
  import { loaded, pageCtx } from '../../boot.svelte';
  import { ui } from '../../state/ui.svelte';
  import Diamond from '../../ui/Diamond.svelte';
  import Icon from '../../ui/Icon.svelte';
  import Clock from './Clock.svelte';
  import Dock from './Dock.svelte';
  import Header from './Header.svelte';
  import NextChip from './NextChip.svelte';
  import Peek from './Peek.svelte';
  import Welcome from './Welcome.svelte';
  import { device } from '../../state/settings.svelte';
  const widgets = $derived(loaded.modules.flatMap((m) => m.widgets.map((w) => ({ ...w, module: m.def.id, side: device.widgetSides[w.id] ?? w.side }))));
  const left = $derived(widgets.filter((w) => w.side === 'left'));
  const right = $derived(widgets.filter((w) => w.side === 'right'));
  // The open peek sits on its module's side.
  const peekSide = $derived(ui.quick ? pageCtx.sideOf(ui.quick.split(':')[0]) : 'left');
  // An open Panel covers a column: the Journal's always the left; a page with its own frame (Calendar) its module's side.
  const panelModule = $derived(ui.panel ? loaded.modules.find((m) => m.def.id === ui.panel!.module) : undefined);
  // The Focus diamond by the clock belongs to Tools: there only while Tools is on.
  const hasFocus = $derived(loaded.modules.some((m) => m.pages.some((p) => p.id === 'focus')));
  const ownFrame = $derived(
    ui.panel ? loaded.modules.find((m) => m.def.id === ui.panel!.module)?.pages.find((p) => p.id === ui.panel!.page)?.frame === 'own' : null,
  );
</script>

<div class="column" class:covered={ui.panel && (ownFrame === false || (ownFrame && pageCtx.sideOf(panelModule!.def.id) === 'left'))}>
  <Header />
  {#each left as w (w.id)}<div><w.component ctx={pageCtx} /></div>{/each}
  {#if peekSide === 'left'}<Peek />{/if}
</div>
{#if right.length || peekSide === 'right'}
  <div class="column right" class:covered={ui.panel && ownFrame && pageCtx.sideOf(panelModule!.def.id) === 'right'}>
    {#each right as w (w.id)}<div><w.component ctx={pageCtx} /></div>{/each}
    {#if peekSide === 'right'}<Peek />{/if}
  </div>
{/if}

<div class="clock"><Clock /></div>
{#if hasFocus}
  <div class="focus">
    <Diamond size={76} label="Focus" title="Focus" onclick={() => pageCtx.open('tools', 'focus')}><Icon name="clock" size={18} /></Diamond>
  </div>
{/if}
<div class="next"><NextChip /></div>

<Dock />
<Welcome />

<style>
  .column {
    position: absolute;
    left: 72px;
    top: 24px;
    width: 520px;
    display: flex;
    flex-direction: column;
    gap: var(--space-5);
  }
  .column.right { left: auto; right: 72px; }
  .column.covered { visibility: hidden; }
  .clock { position: absolute; left: 72px; top: 816px; }
  .focus { position: absolute; left: 248px; top: 808px; }
  .next { position: absolute; left: 252px; top: 1016px; }
</style>
