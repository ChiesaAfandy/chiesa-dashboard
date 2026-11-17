<script lang="ts">
  // Calendar · Agenda (Figma 116): what is coming, grouped by day, in two
  // columns so most of a week fits; the rest scrolls. Days with nothing are
  // skipped, and the next free day is named at the end.
  import type { PageProps } from '../../core/modules';
  import { addDays, shortDate } from '../../core/rules/time';
  import CalendarFrame from './CalendarFrame.svelte';
  import ItemLine from './ItemLine.svelte';
  import { itemsBetween, type CalendarItem } from './items';

  let { ctx, date: shown }: PageProps = $props();

  const from = $derived(shown && shown > ctx.today ? shown : ctx.today);
  const to = $derived(addDays(from, 20));
  let items = $state<CalendarItem[]>([]);
  $effect(() => {
    void ctx.version;
    void itemsBetween(ctx, from, to).then((found) => (items = found));
  });

  const groups = $derived.by(() => {
    const byDay = new Map<string, CalendarItem[]>();
    for (const item of items) byDay.set(item.date, [...(byDay.get(item.date) ?? []), item]);
    return [...byDay.entries()];
  });
  const name = (d: string) => (d === ctx.today ? `Today · ${shortDate(d).replace(/ \w+$/, '')}` : d === addDays(ctx.today, 1) ? `Tomorrow · ${shortDate(d).replace(/ \w+$/, '')}` : shortDate(d).replace(/ \w+$/, ''));
  const freeDay = $derived.by(() => {
    for (let i = 0; i < 21; i++) {
      const d = addDays(from, i);
      if (!items.some((item) => item.date === d && !item.ritual)) return d;
    }
    return null;
  });
</script>

<CalendarFrame {ctx} view="agenda" title="Coming up" date={from}
  nav={{ back: () => ctx.open('calendar', 'agenda', addDays(from, -7)), today: () => ctx.open('calendar', 'agenda'), next: () => ctx.open('calendar', 'agenda', addDays(from, 7)), atToday: from === ctx.today }}>
  <div class="scroll">
    <div class="flow">
      {#each groups as [day, list] (day)}
        <section>
          <h3 class:today={day === ctx.today}>{name(day)}</h3>
          {#each list as item (item.title + (item.time ?? ''))}
            <ItemLine {item} size={14} onopen={() => ctx.open('journal', 'day', day)} />
          {/each}
        </section>
      {:else}
        <p class="nothing">Nothing planned in the next three weeks.</p>
      {/each}
    </div>
    {#if freeDay}<p class="free">Next free day: {shortDate(freeDay)}</p>{/if}
  </div>
</CalendarFrame>

<style>
  .scroll { height: 100%; overflow-y: auto; padding: 10px 4px 12px 0; scrollbar-width: thin; }
  .flow { columns: 2; column-gap: 28px; }
  section { break-inside: avoid; margin-bottom: 8px; }
  h3 { margin: 0 0 2px 6px; font: 600 12px var(--font-text); color: var(--ink-secondary); }
  h3.today { color: var(--accent-sky-deep); }
  .nothing, .free { margin: 4px 6px; font: 500 12px var(--font-text); color: var(--ink-placeholder); }
</style>
