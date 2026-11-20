<script lang="ts">
  import { showTime } from '../../../core/rules/showtime.svelte';
  // A line from the date spine: an event or a planned task on a date.
  //   "coming"  Month's Coming up:   ○ Fri 21 · Rina's fitting       [15.00] Wo
  //   "inline"  Future's dated plans: ○ Cousin's wedding · 18 Oct            Wo
  // Clicking opens that day.
  import type { DateItem } from '../../../core/modules';
  import { dateOf, shortDate } from '../../../core/rules/time';
  import Tag from '../../../ui/Tag.svelte';

  let { item, onopen, variant = 'coming' }: { item: DateItem; onopen: () => void; variant?: 'coming' | 'inline' } = $props();

  const day = $derived(dateOf(item.date));
  const label = $derived(
    variant === 'coming'
      ? `${shortDate(item.date).replace(/ \w+$/, '')} · ${item.title}`
      : `${item.title} · ${day.getDate()} ${day.toLocaleDateString('en-GB', { month: 'short' })}`,
  );
</script>

<button class="row" onclick={onopen} title="Open {shortDate(item.date)}">
  <span class="mark" aria-hidden="true">{#if item.kind === 'event'}<span class="ring"></span>{:else}<span class="diamond"></span>{/if}</span>
  <span class="text">{label}</span>
  {#if item.time}<span class="time">{showTime(item.time)}</span>{/if}
  {#if item.tag}<Tag tag={item.tag} />{/if}
</button>

<style>
  .row {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    width: 100%;
    min-height: 40px;
    padding: 0 8px 0 4px;
    border: none;
    background: none;
    border-radius: var(--radius-row);
    cursor: pointer;
    text-align: left;
    font: 500 19px/1.3 var(--font-text);
    color: var(--ink-primary);
  }
  .row:hover { background: var(--accent-sky-soft); }
  .mark { flex: none; width: 36px; display: grid; place-items: center; }
  .ring { width: 11px; height: 11px; border: 1.5px solid var(--ink-primary); border-radius: 50%; }
  .diamond { width: 9px; height: 9px; transform: rotate(45deg); border: 1.5px solid var(--ink-primary); border-radius: 2px; }
  .text { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .time { flex: none; white-space: nowrap; padding: 2px 6px; color: var(--accent-sky-deep); background: var(--accent-sky-soft); border-radius: var(--radius-chip); font: 700 12px/1.3 var(--font-text); }
</style>
