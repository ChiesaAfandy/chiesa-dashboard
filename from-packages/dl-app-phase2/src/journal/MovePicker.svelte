<script lang="ts">
  // Where should this go? Tomorrow, a day this week, Future, Someday, or a typed day.
  import { findDate } from '../core/format/dates';
  import { addDays, monthName, nextMonth, shortDate } from '../core/rules/time';
  import Popover from './Popover.svelte';

  let { date, today, laterToo, onpick, onclose }: {
    date: string;
    today: string;
    /** Tasks can also go to Future or Someday; events and notes only to a day. */
    laterToo: boolean;
    onpick: (to: string) => void;
    onclose: () => void;
  } = $props();

  const from = $derived(date < today ? today : date);
  const days = $derived(Array.from({ length: 6 }, (_, i) => addDays(from, i + 1)));
  let typed = $state('');
  const typedDate = $derived(findDate(typed.trim(), today)?.date);

  function onkeydown(event: KeyboardEvent) {
    if (event.key === 'Enter' && typedDate) onpick(typedDate);
  }
</script>

<Popover title="Move to" {onclose} width={260}>
  {#if date < today}
    <button class="option" onclick={() => onpick(today)}>Today <span>{shortDate(today)}</span></button>
  {/if}
  {#each days as day, i}
    <button class="option" onclick={() => onpick(day)}>{i === 0 && from === today ? 'Tomorrow' : shortDate(day).split(' ')[0]} <span>{shortDate(day)}</span></button>
  {/each}
  {#if laterToo}
    <hr />
    <button class="option" onclick={() => onpick(nextMonth(today))}>Future <span>{monthName(nextMonth(today), today)}</span></button>
    <button class="option" onclick={() => onpick('someday')}>Someday <span>no date</span></button>
  {/if}
  <hr />
  <input class="body-s" placeholder="type a day: fri, 21 nov…" bind:value={typed} {onkeydown} />
  {#if typedDate}<p class="hint label-s">Enter → {shortDate(typedDate)}</p>{/if}
</Popover>

<style>
  .option {
    display: flex;
    justify-content: space-between;
    padding: 6px 8px;
    border: none;
    background: none;
    border-radius: var(--radius-row);
    cursor: pointer;
    font: 600 14px/1.3 var(--font-text);
    text-align: left;
  }
  .option span { color: var(--ink-secondary); font-weight: 500; }
  .option:hover, .option:focus-visible { background: var(--accent-sky-soft); }
  hr { width: 100%; margin: 4px 0; border: none; border-top: 1px solid var(--line-soft); }
  input { height: 32px; padding: 0 10px; border: 1px solid var(--line-default); border-radius: var(--radius-row); user-select: text; }
  .hint { margin: 2px 4px 0; color: var(--accent-sky-deep); }
</style>
