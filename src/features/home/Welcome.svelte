<script lang="ts">
  // First launch (Figma "Home · first launch"): three things to know.
  // "Show me around" opens the menu on the Journal pages.
  import { settings } from '../../state/settings.svelte';
  import { showToast, ui } from '../../state/ui.svelte';

  function around() {
    ui.welcome = false;
    ui.menuOpen = true;
    ui.shelf = 'journal';
    showToast('These are your journal pages. Esc closes the menu.');
  }
</script>

{#if ui.welcome}
  <section class="welcome" data-hit aria-label="Welcome">
    <h2>Welcome, {settings.name}</h2>
    <p class="label-m">Three things to know:</p>
    <ol>
      <li>Write anything on the Today card with + (or Ctrl+Alt+. from anywhere).</li>
      <li>The Home diamond opens your journal: Day, Month, Future, Someday, Routines.</li>
      <li>From {settings.clock.closeFrom} the dashboard asks you to close the day. Two minutes.</li>
    </ol>
    <div class="row">
      <button class="fill" onclick={() => (ui.welcome = false)}>Got it</button>
      <button onclick={around}>Show me around</button>
    </div>
  </section>
{/if}

<style>
  .welcome { position: absolute; left: 680px; top: 300px; width: 560px; padding: 26px 26px 22px; background: var(--journal-paper); border: 1px solid var(--journal-border); border-radius: var(--radius-glass); box-shadow: var(--shadow-panel); animation: rise var(--motion-base) ease-out; }
  h2 { margin: 0 0 14px; font: 500 25px var(--font-title); color: var(--ink-primary); }
  p { margin: 0 0 8px; color: var(--ink-secondary); }
  ol { margin: 0 0 16px; padding-left: 22px; display: grid; gap: 8px; font: 500 15px/1.4 var(--font-text); color: var(--ink-primary); }
  .row { display: flex; gap: 8px; }
  button { height: 34px; padding: 0 14px; border: 1px solid var(--line-default); border-radius: 8px; background: var(--bg-surface); cursor: pointer; font: 700 13px var(--font-text); color: var(--ink-primary); }
  .fill { color: var(--ink-on-fill); background: var(--accent-sky); border-color: var(--accent-sky); }
</style>
