<script lang="ts">
  import { showTime } from '../../core/dates/showtime.svelte';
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
  const focusFirst = (node: HTMLElement) => void queueMicrotask(() => node.focus());
  function trap(event: KeyboardEvent) {
    if (event.key !== 'Tab') return;
    const keys = [...(event.currentTarget as HTMLElement).querySelectorAll<HTMLElement>('button')];
    const at = keys.indexOf(document.activeElement as HTMLElement);
    event.preventDefault();
    keys[(at + (event.shiftKey ? keys.length - 1 : 1)) % keys.length]?.focus();
  }
</script>

{#if ui.welcome}
  <!-- A dialog takes focus (audit I5): "Got it" is focused, Tab stays inside. -->
  <div class="welcome" data-hit role="dialog" aria-modal="true" aria-label="Welcome" tabindex="-1" onkeydown={trap}>
    <h2>Welcome, {settings.name}</h2>
    <p class="label-m">Three things to know:</p>
    <ol>
      <li>Write anything on the Today card with + (or Ctrl+Alt+. from anywhere).</li>
      <li>The Home diamond opens your journal: Day, Month, Future, Someday, Routines.</li>
      <li>From {showTime(settings.clock.closeFrom)} the dashboard asks you to close the day. Two minutes.</li>
    </ol>
    <div class="row">
      <button class="btn main" use:focusFirst onclick={() => (ui.welcome = false)}>Got it</button>
      <button class="btn" onclick={around}>Show me around</button>
    </div>
  </div>
{/if}

<style>
  .welcome { position: absolute; left: 680px; top: 300px; width: 560px; padding: 26px 26px 22px; background: var(--journal-paper); border: 1px solid var(--journal-border); border-radius: var(--radius-glass); box-shadow: var(--shadow-panel); animation: rise var(--motion-base) ease-out; }
  h2 { margin: 0 0 14px; font: 500 25px var(--font-title); color: var(--ink-primary); }
  p { margin: 0 0 8px; color: var(--ink-secondary); }
  ol { margin: 0 0 16px; padding-left: 22px; display: grid; gap: 8px; font: 500 15px/1.4 var(--font-text); color: var(--ink-primary); }
  .row { display: flex; gap: 8px; }
</style>
