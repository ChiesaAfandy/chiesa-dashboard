<script lang="ts">
  // The whole window: 1920 × 1080 on the side monitor.
  // Standalone mode draws the sky background; overlay mode is transparent and
  // lets clicks through wherever nothing is marked `data-hit`.
  import { onMount } from 'svelte';
  import { boot, openToday } from './boot.svelte';
  import Book from './features/book/Book.svelte';
  import Home from './features/home/Home.svelte';
  import ChooseVault from './features/shell/ChooseVault.svelte';
  import PanelHost from './features/shell/PanelHost.svelte';
  import RitualHost from './features/shell/RitualHost.svelte';
  import { setOverlay, watchHitRects } from './platform/overlay';
  import { clock } from './state/clock.svelte';
  import { back, ui } from './state/ui.svelte';
  import Toast from './ui/Toast.svelte';

  onMount(() => {
    void boot();
    return watchHitRects();
  });

  $effect(() => {
    void setOverlay(ui.overlay);
  });

  // When the clock passes the day start (04:00), turn to the new day's page.
  $effect(() => {
    clock.now;
    if (ui.stage === 'ready') void openToday();
  });

  function onkeydown(event: KeyboardEvent) {
    if (event.key === 'Escape' && back()) event.preventDefault();
  }
</script>

<svelte:window {onkeydown} />

<main class:overlay={ui.overlay}>
  {#if ui.stage === 'vault'}
    <ChooseVault />
  {:else if ui.stage === 'ready'}
    {#if ui.book}
      <Book />
    {:else}
      <Home />
      <PanelHost />
    {/if}
    <RitualHost />
    <Toast />
  {/if}
</main>

<style>
  main {
    position: fixed;
    inset: 0;
    width: 1920px;
    height: 1080px;
    background: linear-gradient(180deg, #dff4fd 0%, #f4f8fc 42%, #fbfbfd 100%);
  }
  main.overlay { background: transparent; }
</style>
