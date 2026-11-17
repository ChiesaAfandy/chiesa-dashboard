<script lang="ts">
  // First launch: the journal folder has to be chosen once.
  import { chooseVault } from '../../boot.svelte';
</script>

<section class="card" data-hit>
  <h1 class="title-m">Where should your journal live?</h1>
  <p class="body-s">
    Choose a folder (for example <b>D:\Dashboard</b>). The app keeps plain Markdown files there,
    one per day, which you can also open in Obsidian. You choose this once.
  </p>
  <button class="label-m" onclick={chooseVault}>Choose folder</button>
</section>

<style>
  .card {
    position: absolute;
    left: 72px;
    top: 24px;
    width: 520px;
    padding: 24px;
    display: grid;
    gap: var(--space-3);
    justify-items: start;
    background: var(--journal-paper);
    border: 1px solid var(--journal-border);
    border-radius: var(--radius-paper);
    box-shadow: var(--shadow-card);
  }
  h1, p { margin: 0; }
  p { color: var(--ink-secondary); }
  button {
    padding: 8px 16px;
    color: var(--ink-on-fill);
    background: var(--accent-sky);
    border: none;
    border-radius: var(--radius-button);
    cursor: pointer;
  }
</style>
