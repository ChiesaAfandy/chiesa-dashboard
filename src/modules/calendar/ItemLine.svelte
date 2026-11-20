<script lang="ts">
  import { showTime } from '../../core/rules/showtime.svelte';
  // One line in the Calendar: its mark (○ event, ◇ task, purple ◆ ritual),
  // the time chip, the title and the tag.
  import Tag from '../../ui/Tag.svelte';
  import type { CalendarItem } from './items';

  let { item, onopen, size = 15 }: { item: CalendarItem; onopen: () => void; size?: number } = $props();
</script>

<button class="line" class:ritual={item.ritual} style:--size="{size}px" onclick={onopen}>
  <span class="mark" class:event={item.kind === 'event'}></span>
  {#if item.time}<span class="time">{showTime(item.time)}</span>{:else}<span class="todo">to do</span>{/if}
  <span class="title">{item.title}</span>
  {#if item.tag && !item.ritual}<Tag tag={item.tag} />{/if}
</button>

<style>
  .line { display: flex; align-items: center; gap: 10px; width: 100%; min-height: 28px; padding: 0 6px; border: none; border-radius: var(--radius-row); background: none; cursor: pointer; text-align: left; font: 500 var(--size)/1.3 var(--font-text); color: var(--ink-primary); }
  .line:hover { background: var(--accent-sky-soft); }
  .mark { width: 8px; height: 8px; flex: none; margin: 0 2px; transform: rotate(45deg); border: 1.5px solid var(--ink-primary); border-radius: 1.5px; }
  .mark.event { transform: none; width: 10px; height: 10px; border-radius: 50%; margin: 0 1px; }
  .ritual .mark { background: var(--ritual-purple); border-color: var(--ritual-purple); }
  .time { flex: none; min-width: 44px; white-space: nowrap; padding-inline: 6px; text-align: center; padding: 2px 0; border-radius: var(--radius-chip); background: var(--accent-sky-soft); font: 700 12px var(--font-text); color: var(--accent-sky-deep); }
  .ritual .time { background: var(--ritual-soft); color: var(--ritual-deep); }
  .todo { flex: none; width: 44px; text-align: center; font: 600 12px var(--font-text); color: var(--ink-secondary); }
  .title { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .ritual .title { color: var(--ritual-deep); }
</style>
