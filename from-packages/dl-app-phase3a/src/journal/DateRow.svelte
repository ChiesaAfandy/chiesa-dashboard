<script lang="ts">
  // A line from the date spine (Coming up, the Future log's dated plans):
  // its date, time and title. Clicking opens that day.
  import type { DateItem } from '../core/modules';
  import { shortDate } from '../core/rules/time';
  import Tag from '../ui/Tag.svelte';

  let { item, onopen, showDate = true }: { item: DateItem; onopen: () => void; showDate?: boolean } = $props();
</script>

<button class="row" onclick={onopen} title="Open {shortDate(item.date)}">
  {#if showDate}<span class="date label-s">{shortDate(item.date).replace(/ \w+$/, '')}</span>{/if}
  <span class="mark" aria-hidden="true">{#if item.kind === 'event'}<span class="ring"></span>{:else}<span class="diamond"></span>{/if}</span>
  {#if item.time}<span class="time label-s">{item.time}</span>{/if}
  <span class="text">{item.title}</span>
  {#if item.tag}<Tag tag={item.tag} />{/if}
</button>

<style>
  .row {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    width: 100%;
    min-height: 34px;
    padding: 0 var(--space-2) 0 var(--space-1);
    border: none;
    background: none;
    border-radius: var(--radius-row);
    cursor: pointer;
    text-align: left;
    font: 500 15px/1.3 var(--font-text);
    color: var(--ink-primary);
  }
  .row:hover { background: var(--accent-sky-soft); }
  .date { flex: none; width: 48px; color: var(--ink-secondary); font-weight: 700; }
  .mark { flex: none; width: 16px; display: grid; place-items: center; }
  .ring { width: 9px; height: 9px; border: 1.5px solid var(--ink-primary); border-radius: 50%; }
  .diamond { width: 8px; height: 8px; transform: rotate(45deg); border: 1.5px solid var(--ink-primary); border-radius: 1px; }
  .time { flex: none; padding: 1px 7px; color: var(--accent-sky-deep); background: var(--accent-sky-soft); border-radius: var(--radius-chip); font-weight: 700; }
  .text { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
</style>
