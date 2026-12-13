<script lang="ts">
  // Home: what is always on screen. Left column: the date, then each module's
  // widget (the Journal's Today card), then the peek. The clock corner, and
  // the dock. Modules fill the slots; with a module off its parts are simply not here.
  import { loaded, pageCtx } from '../../boot.svelte';
  import { ui } from '../../state/ui.svelte';
  import Diamond from '../../ui/Diamond.svelte';
  import Icon from '../../ui/Icon.svelte';
  import Clock from './Clock.svelte';
  import Dock from './Dock.svelte';
  import Header from './Header.svelte';
  import Peek from './Peek.svelte';
  import Welcome from './Welcome.svelte';
  const widgets = $derived(loaded.modules.flatMap((m) => m.widgets));
  const BesideClock = $derived(loaded.modules.flatMap((m) => m.besideClock)[0]);
  // The Focus diamond by the clock belongs to Tools: there only while Tools is on.
  const hasFocus = $derived(loaded.modules.some((m) => m.pages.some((p) => p.id === 'focus')));
  const ownFrame = $derived(
    ui.panel ? loaded.modules.find((m) => m.def.id === ui.panel!.module)?.pages.find((p) => p.id === ui.panel!.page)?.frame === 'own' : null,
  );
</script>

<!-- While a Panel is open it covers the left column, as in the design. -->
<!-- A journal Panel covers the left column; a page with its own small frame (Calendar) does not. -->
<div class="column" class:covered={ui.panel && ownFrame === false}>
  <Header />
  {#each widgets as Widget}<div><Widget ctx={pageCtx} /></div>{/each}
  <Peek />
</div>

<div class="clock"><Clock /></div>
{#if hasFocus}
  <div class="focus">
    <Diamond size={76} label="Focus" title="Focus" onclick={() => pageCtx.open('tools', 'focus')}><Icon name="clock" size={18} /></Diamond>
  </div>
{/if}
{#if BesideClock}<div class="next"><BesideClock ctx={pageCtx} /></div>{/if}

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
  .column.covered { visibility: hidden; }
  .clock { position: absolute; left: 72px; top: 816px; }
  .focus { position: absolute; left: 248px; top: 808px; }
  .next { position: absolute; left: 252px; top: 1016px; }
</style>
