<script lang="ts">
  // Where should this go? Days, months and Someday, depending on the page:
  //   a day     → the next days · this month (no day yet) · the months ahead · Someday
  //   a month   → the next days · next months · Someday
  //   Future    → other months · a day · Someday
  //   Someday   → "Plan it": this month · next months · a day
  import { findDate } from '../../../core/format/dates';
  import { kindOf, type Place } from '../../../core/places';
  import { addDays, monthName, nextMonth, shortDate } from '../../../core/rules/time';
  import Popover from '../../../kit/Popover.svelte';

  let { from, today, laterToo, moved = 0, ondrop, onpick, onclose }: {
    from: Place;
    today: string;
    /** Tasks can also go to a month or Someday; events and notes only to a day. */
    laterToo: boolean;
    /** How often it was moved already: from the 3rd move on, ask if it's still worth it (R5 R1, R6). */
    moved?: number;
    /** "Drop it": the line no longer matters (cancelled). */
    ondrop?: () => void;
    onpick: (to: string) => void;
    onclose: () => void;
  } = $props();

  const kind = $derived(kindOf(from));
  // A line on a day moves relative to *that* day (report 26 Nov: from 3 Oct, "the next day" is 4 Oct,
  // not tomorrow, and "4 oct" means this year's).
  const start = $derived(kind === 'day' ? from : today);
  const days = $derived(Array.from({ length: kind === 'day' ? 6 : 4 }, (_, i) => addDays(start, i + 1)));
  const thisMonth = $derived(today.slice(0, 7));
  const months = $derived.by(() => {
    if (!laterToo) return [];
    // From a day too: this month's list (no day yet, the method's daily migration) and the months ahead (1.2.9).
    const list = [thisMonth];
    while (list.length < (kind === 'day' ? 4 : 6)) list.push(nextMonth(`${list.at(-1)}-01`));
    return list;
  });
  let typed = $state('');
  const typedDate = $derived(findDate(typed.trim(), start)?.date);

  function onkeydown(event: KeyboardEvent) {
    if (event.key === 'Enter' && typedDate) onpick(typedDate);
  }
  const dayName = (day: string, i: number) => (day === addDays(today, 1) ? 'Tomorrow' : i === 0 ? 'Next day' : shortDate(day).split(' ')[0]);
</script>

<Popover title={kind === 'someday' ? 'Plan it' : 'Move to'} {onclose} width={260}>
  {#if moved >= 2 && laterToo}
    <div class="worth">
      <p>This would be its {moved + 1}{moved + 1 === 3 ? 'rd' : 'th'} move. Still worth it?</p>
      <span>
        <button class="btn small quiet" onclick={() => onpick('someday')}>Someday</button>
        {#if ondrop}<button class="btn small quiet" onclick={ondrop}>Drop it</button>{/if}
      </span>
      <small>or keep moving it:</small>
    </div>
  {/if}
  {#if kind !== 'day' || from !== today}
    <button class="option" onclick={() => onpick(today)}>Today <span>{shortDate(today)}</span></button>
  {/if}
  {#each days as day, i}
    <!-- Yesterday's "next day" is today, already offered above (audit 28 Nov). -->
    {#if !(day === today && (kind !== 'day' || from !== today))}
      <button class="option" onclick={() => onpick(day)}>{dayName(day, i)} <span>{shortDate(day, today)}</span></button>
    {/if}
  {/each}
  {#if months.length}
    <hr />
    {#each months as month}
      <button class="option" onclick={() => onpick(month)}>
        {month === thisMonth ? 'This month' : monthName(month, today)}
        <span>{month === thisMonth ? 'no day yet' : 'Future log'}</span>
      </button>
    {/each}
  {/if}
  {#if laterToo && kind !== 'someday'}
    <button class="option" onclick={() => onpick('someday')}>Someday <span>no date</span></button>
  {/if}
  <hr />
  <input class="body-s" placeholder="type a day: fri, 21 nov…" bind:value={typed} {onkeydown} />
  {#if typedDate}<p class="hint label-s">Enter → {shortDate(typedDate, today)}</p>{/if}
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
  .worth { display: grid; gap: 6px; margin-bottom: 6px; padding: 8px; border-radius: var(--radius-row); background: var(--signal-red-wash); }
  .worth p { margin: 0; font: 700 13px var(--font-text); color: var(--signal-red-deep); }
  .worth span { display: flex; gap: 6px; }
  .worth small { font: 600 12px var(--font-text); color: var(--ink-secondary); }
  .option span { color: var(--ink-secondary); font-weight: 500; }
  .option:hover, .option:focus-visible { background: var(--accent-sky-soft); }
  hr { width: 100%; margin: 4px 0; border: none; border-top: 1px solid var(--line-soft); }
  input { height: 32px; padding: 0 10px; border: 1px solid var(--line-default); border-radius: var(--radius-row); user-select: text; }
  .hint { margin: 2px 4px 0; color: var(--accent-sky-deep); }
</style>
