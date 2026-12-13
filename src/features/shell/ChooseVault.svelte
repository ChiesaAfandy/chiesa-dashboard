<script lang="ts">
  // First launch: the journal folder has to be chosen once. Also shown when the saved
  // folder was moved or renamed while the app was closed (vaultCheck.missing).
  import { chooseVault, vaultCheck } from '../../boot.svelte';
</script>

<section class="card" data-hit>
  {#if vaultCheck.missing}
    <h1 class="title-m">Your journal folder isn't there</h1>
    <p class="body-s">
      <b>{vaultCheck.missing}</b> was moved, renamed or is on a drive that isn't connected.
      Choose where it is now; nothing has been written anywhere.
    </p>
  {:else}
    <h1 class="title-m">Where should your journal live?</h1>
    <p class="body-s">
      Choose a folder (for example <b>D:\Dashboard\Journal</b>). The app keeps plain Markdown files there,
      one per day, which you can also open in Obsidian. You choose this once.
    </p>
  {/if}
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
