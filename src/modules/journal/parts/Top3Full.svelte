<script lang="ts">
  // Top 3 is full: which one should make room?
  import type { EntryAt } from '../../../core/format/doc';
  import Popover from '../../../kit/Popover.svelte';

  let { text, slots, onpick, onclose }: { text: string; slots: EntryAt[]; onpick: (id: string) => void; onclose: () => void } = $props();
</script>

<Popover title="Top 3 is full" {onclose} width={360}>
  <p class="sub label-s">Replace one with “{text}”?</p>
  {#each slots as { entry }, i}
    <div class="option">
      <b>{i + 1}</b>
      <span>{entry.text}</span>
      <button class="label-s" onclick={() => onpick(entry.id!)}>Replace</button>
    </div>
  {/each}
  <p class="sub label-s">The replaced one goes back to the log. Esc keeps it as it is.</p>
</Popover>

<style>
  .sub { margin: 0 4px; color: var(--ink-secondary); }
  .option {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 4px 6px 4px 10px;
    border: 1px solid var(--line-soft);
    border-radius: var(--radius-row);
    font: 500 14px/1.3 var(--font-text);
  }
  b { color: var(--accent-sky-deep); }
  span { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  button { padding: 3px 10px; color: var(--accent-sky-deep); background: var(--bg-surface); border: 1px solid var(--line-default); border-radius: var(--radius-chip); cursor: pointer; font-weight: 700; }
  button:hover { color: var(--ink-on-fill); background: var(--accent-sky); border-color: var(--accent-sky); }
</style>
