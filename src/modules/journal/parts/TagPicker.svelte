<script lang="ts">
  // Pick a tag (life area) for a line.
  import type { Tag } from '../../../core/model';
  import Popover from '../../../kit/Popover.svelte';

  let { tags, current, onpick, onclose }: { tags: Tag[]; current?: string; onpick: (key: string) => void; onclose: () => void } = $props();
</script>

<Popover title="Tag" {onclose} width={240}>
  {#each tags as tag}
    <button class="option" class:current={tag.key === current} onclick={() => onpick(tag.key)}>
      <span class="dot" style:background={tag.color}></span>
      <b style:color={tag.color}>{tag.short}</b>
      <span class="name">{tag.name}</span>
    </button>
  {/each}
</Popover>

<style>
  .option {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 6px 8px;
    border: none;
    background: none;
    border-radius: var(--radius-row);
    cursor: pointer;
    font: 500 14px/1.3 var(--font-text);
  }
  .option:hover, .option.current { background: var(--accent-sky-soft); }
  .dot { width: 10px; height: 10px; border-radius: 50%; }
  b { width: 30px; text-align: left; }
  .name { color: var(--ink-secondary); }
</style>
