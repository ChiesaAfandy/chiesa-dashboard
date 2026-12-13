<script lang="ts">
  // Phase 0: the overlay test. This screen is replaced by Home in Phase 1.
  // What to check is written on the card itself.
  import { onMount } from 'svelte';
  import { getCurrentWindow } from '@tauri-apps/api/window';
  import { isTauri } from '@tauri-apps/api/core';
  import { setOverlay, watchHitRects } from './platform/overlay';

  let overlay = $state(false);
  let clicks = $state(0);
  let text = $state('');
  let fps = $state(0);

  $effect(() => {
    void setOverlay(overlay);
  });

  onMount(() => {
    const stop = watchHitRects();

    // A rough frame counter, to see whether the window slows anything down.
    let frames = 0;
    let last = performance.now();
    let raf = requestAnimationFrame(function tick(now) {
      frames++;
      if (now - last >= 1000) {
        fps = frames;
        frames = 0;
        last = now;
      }
      raf = requestAnimationFrame(tick);
    });

    return () => {
      stop();
      cancelAnimationFrame(raf);
    };
  });

  function quit() {
    if (isTauri()) void getCurrentWindow().close();
  }
</script>

<main class:overlay>
  <section class="card" data-hit>
    <h1 class="title-m">Overlay test</h1>
    <p class="label-s meta">Phase 0 · {fps} frames a second</p>

    <ol class="body-s">
      <li>This window fills the side monitor, with no title bar.</li>
      <li>Switch <b>Overlay</b> on: the blue background disappears and you see what is behind.</li>
      <li>Click on empty space: the app behind gets the click.</li>
      <li>Click the button and type in the box: both still work.</li>
      <li>Move across the card's edge a few times: no flicker.</li>
    </ol>

    <div class="row">
      <button class="primary label-m" onclick={() => (overlay = !overlay)}>
        Overlay: {overlay ? 'on' : 'off'}
      </button>
      <button class="secondary label-m" onclick={() => clicks++}>Clicked {clicks}×</button>
      <button class="secondary label-m" onclick={quit}>Quit</button>
    </div>

    <input class="body-m" placeholder="type here…" bind:value={text} />
  </section>

  <button class="diamond label-s" data-hit onclick={() => clicks++} aria-label="A second clickable thing">
    <span>{clicks}</span>
  </button>
</main>

<style>
  main {
    position: fixed;
    inset: 0;
    background: linear-gradient(180deg, #dff4fd 0%, #f7f9fc 45%, #fbfbfd 100%);
    transition: background var(--motion-base) ease-out;
  }
  main.overlay {
    background: transparent;
  }

  .card {
    position: absolute;
    left: var(--space-9);
    top: var(--space-5);
    width: 520px;
    padding: var(--space-5);
    background: var(--journal-paper);
    border: 1px solid var(--journal-border);
    border-radius: var(--radius-paper);
    box-shadow: var(--shadow-card);
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }
  h1, p, ol { margin: 0; }
  .meta { color: var(--ink-secondary); }
  ol { padding-left: var(--space-5); display: grid; gap: var(--space-1); }

  .row { display: flex; gap: var(--space-2); }
  button { cursor: pointer; border-radius: var(--radius-button); padding: 7px 14px; }
  .primary { background: var(--accent-sky); color: var(--ink-on-fill); border: 1px solid var(--accent-sky); }
  .secondary { background: var(--bg-surface); border: 1px solid var(--line-default); }
  .secondary:hover { background: var(--accent-sky-soft); border-color: var(--accent-sky); }

  input {
    height: 40px;
    padding: 0 var(--space-3);
    background: var(--bg-surface);
    border: 1px dashed var(--line-default);
    border-radius: var(--radius-row);
    user-select: text;
  }

  .diamond {
    position: absolute;
    left: calc(50% - 44px);
    bottom: 80px;
    width: 88px;
    height: 88px;
    padding: 0;
    transform: rotate(45deg);
    background: var(--accent-sky);
    color: var(--ink-on-fill);
    border: none;
    border-radius: var(--radius-glass);
    box-shadow: var(--shadow-glow);
  }
  .diamond span { display: block; transform: rotate(-45deg); }
</style>
