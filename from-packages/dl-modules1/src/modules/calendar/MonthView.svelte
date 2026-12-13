<script lang="ts">
  // Calendar · Month (Figma 113): date diamonds on the left (dot = written
  // that day), the picked day on the right in time order. Click a date to see
  // its day, click it again to open it in the Journal.
  import type { PageProps } from '../../core/modules';
  import { dateOf, isoDate, nextMonth, shortDate } from '../../core/rules/time';
  import DateDiamonds from '../../kit/DateDiamonds.svelte';
  import CalendarFrame from './CalendarFrame.svelte';
  import ItemLine from './ItemLine.svelte';
  import { itemsBetween, type CalendarItem } from './items';

  let { ctx, date: shown }: PageProps = $props();

  const date = $derived(shown ?? ctx.today);
  const month = $derived(date.slice(0, 7));
  const first = $derived(`${month}-01`);
  const last = $derived(isoDate(new Date(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0, 12)));
  let picked = $state<string | undefined>();
  const day = $derived(picked ?? (month === ctx.today.slice(0, 7) ? ctx.today : first));

  let dots = $state<Record<string, number>>({});
  let items = $state<CalendarItem[]>([]);
  $effect(() => {
    void ctx.version;
    void ctx.loggedDays(first, last).then((found) => (dots = found));
  });
  $effect(() => {
    void ctx.version;
    void itemsBetween(ctx, day, day).then((found) => (items = found));
  });

  function pick(d: string) {
    if (picked === d) ctx.open('journal', 'day', d);
    else picked = d;
  }
  const go = (m: string) => ctx.open('calendar', 'month', `${m}-01`);
  const prev = $derived.by(() => {
    const d = dateOf(first);
    d.setMonth(d.getMonth() - 1);
    return isoDate(d).slice(0, 7);
  });
  const title = $derived(dateOf(first).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }));
</script>

<CalendarFrame {ctx} view="month" {title} {date}
  nav={{ back: () => go(prev), today: () => ctx.open('calendar', 'month'), next: () => go(nextMonth(first)), atToday: month === ctx.today.slice(0, 7) }}>
  <div class="split">
    <div class="left">
      <DateDiamonds {month} today={ctx.today} {dots} selected={picked} size={28} wide onpick={pick} />
      <p class="hint">Click a date to see its day · click again to open it</p>
    </div>
    <div class="right">
      <p class="day">{shortDate(day)}{day === ctx.today ? ' · today' : ''} · {items.length} planned</p>
      <div class="list">
        {#each items.slice(0, 5) as item (item.date + item.title + (item.time ?? ''))}
          <ItemLine {item} onopen={() => ctx.open('journal', 'day', item.date)} />
        {:else}
          <p class="nothing">Nothing planned. A free day.</p>
        {/each}
      </div>
      {#if items.length > 5}<button class="link" onclick={() => ctx.open('journal', 'day', day)}>+{items.length - 5} more · Open {shortDate(day).replace(/ \w+$/, '')} ›</button>{/if}
      {#if ctx.has('journal', 'month')}<button class="link bottom" onclick={() => ctx.open('journal', 'month', first)}>Open Month page ›</button>{/if}
    </div>
  </div>
</CalendarFrame>

<style>
  .split { display: grid; grid-template-columns: 300px 1fr; gap: 20px; height: 100%; padding-top: 8px; }
  .left { border-right: 1px solid var(--journal-divider); padding-right: 16px; }
  .hint { margin: 2px 0 0; font: 500 12px var(--font-text); color: var(--ink-secondary); }
  .right { position: relative; display: flex; flex-direction: column; gap: 4px; min-width: 0; }
  .day { margin: 4px 6px 4px; font: 600 12px var(--font-text); color: var(--ink-secondary); }
  .list { display: grid; gap: 2px; }
  .nothing { margin: 4px 6px; font: 500 14px var(--font-text); color: var(--ink-placeholder); }
  .link { align-self: flex-start; padding: 0 6px; border: none; background: none; cursor: pointer; font: 600 12px var(--font-text); color: var(--accent-sky-deep); }
  .link.bottom { position: absolute; right: 0; bottom: 12px; }
</style>
