<script lang="ts">
  // Future · Full page (Figma "Future · Full page"): the quarter over both
  // pages. Left: last month and this month; right: the months ahead and the
  // open line after the last one. Each page scrolls on its own. ‹ › walk a quarter at a time,
  // back to fill in old months too (report 26 Nov): a month that has started writes into its month plan.
  import { previousMonth } from '../commands/month';
  import type { DateItem, PageProps } from '../../../core/modules';
  import { dateOf, isoDate, monthName, nextMonth } from '../../../core/rules/time';
  import BookHead from '../parts/BookHead.svelte';
  import DateRow from '../parts/DateRow.svelte';
  import JournalRow from '../parts/JournalRow.svelte';
  import OpenLine from '../parts/OpenLine.svelte';
  import Section from '../parts/Section.svelte';
  import ScrollArea from '../../../ui/ScrollArea.svelte';
  import { futureMonth, futureMonths, monthAlso, monthTop3 } from '../lists';
  import { monthPlace } from '../../../core/places';

  let { ctx }: PageProps = $props();
  $effect(() => {
    void ctx.ensurePage('future');
  });

  const thisMonth = $derived(ctx.today.slice(0, 7));
  /** Quarters away from now (‹ − 1, › + 1). */
  let quarter = $state(0);
  const shift = (month: string, by: number) => { let m = month; for (let i = 0; i < Math.abs(by); i++) m = by > 0 ? nextMonth(`${m}-01`) : previousMonth(m); return m; };
  const centre = $derived(shift(thisMonth, quarter * 3));
  const lastMonth = $derived(previousMonth(centre));
  const ahead = $derived.by(() => {
    const list = [nextMonth(`${centre}-01`)];
    while (list.length < 3) list.push(nextMonth(`${list.at(-1)}-01`));
    return quarter === 0 ? [...list, ...futureMonths(ctx.page('future')).filter((m) => m > list.at(-1)!)] : list;
  });
  const shown = $derived([lastMonth, centre, ...ahead.slice(0, 3)]);
  // A month that has started keeps its plan in its own file (Journal/Months).
  $effect(() => {
    for (const m of shown) if (m <= thisMonth) void ctx.ensurePage(monthPlace(m));
  });
  const short = (m: string) => dateOf(`${m}-01`).toLocaleDateString('en-GB', { month: 'short', year: m.slice(0, 4) === thisMonth.slice(0, 4) ? undefined : 'numeric' });
  const doc = $derived(ctx.page('future'));

  let dated = $state<DateItem[]>([]);
  $effect(() => {
    void ctx.version;
    const end = shown.at(-1)!;
    void ctx.between(`${lastMonth}-01`, isoDate(new Date(Number(end.slice(0, 4)), Number(end.slice(5, 7)), 0, 12))).then((items) => (dated = items.filter((i) => i.kind === 'event' || i.date > ctx.today)));
  });

  let editing = $state<string | null>(null);
  let target = $state<string | undefined>();
  const chosen = $derived(target && shown.includes(target) ? target : quarter < 0 ? centre : ahead[0]);
  const name = (m: string) => dateOf(`${m}-01`).toLocaleDateString('en-GB', { month: 'short' });
  const note = (m: string) => (m === previousMonth(thisMonth) ? '· last month' : m === thisMonth ? '· this month' : m < thisMonth ? '· month plan' : '');
</script>

{#snippet monthBlock(month: string)}
  {@const plan = month <= thisMonth ? ctx.page(monthPlace(month)) : undefined}
  {@const planned = plan ? [...monthTop3(plan), ...monthAlso(plan)] : []}
  {@const lines = futureMonth(doc, month)}
  {@const days = dated.filter((item) => item.date.startsWith(month))}
  <Section title={monthName(month, ctx.today)} note={note(month)} />
  {#each planned as { entry } (entry.id)}
    <JournalRow {entry} date={monthPlace(month)} {ctx} editing={editing === entry.id} onedit={(on) => (editing = on ? entry.id! : null)} />
  {/each}
  {#each lines as { entry } (entry.id)}
    <JournalRow {entry} date="future" {ctx} editing={editing === entry.id} onedit={(on) => (editing = on ? entry.id! : null)} />
  {/each}
  {#each days as item (item.date + item.title + (item.id ?? ''))}
    <DateRow {item} variant="inline" onopen={() => ctx.openFull('day', item.date)} />
  {/each}
  {#if !lines.length && !days.length && !planned.length}<p class="nothing">Nothing yet</p>{/if}
{/snippet}

<div class="book-page">
  <div class="left">
    <BookHead tag="Future" title="{name(lastMonth)} — {name(ahead[2])} {ahead[2].slice(0, 4)}" meta="Plans further out. Each month's items move into that month when it starts."
      nav={{ back: () => (quarter -= 1), home: () => (quarter = 0), next: () => (quarter += 1), backLabel: short(shift(centre, -3)), homeLabel: 'Now', nextLabel: short(shift(centre, 3)), atHome: quarter === 0 }} />
    <ScrollArea>
      <div class="rows" data-rows role="list">
        {@render monthBlock(lastMonth)}
        {@render monthBlock(centre)}
      </div>
    </ScrollArea>
  </div>
  <div class="right">
    <ScrollArea>
      <div class="rows" data-rows role="list">
        {#each ahead as month}{@render monthBlock(month)}{/each}
      </div>
      {#snippet footer()}
        <div class="pills">
          {#each shown as m}<button class:on={chosen === m} onclick={() => (target = m)}>{name(m)}</button>{/each}
        </div>
        <OpenLine today={ctx.today} marks={['task', 'event', 'note']} months target={monthName(chosen, ctx.today)} placeholder="plan for a later month…"
          onsave={(mark, text, ignoreDate, day) => ctx.run('entry.add', { date: 'future', mark, text, ignoreDate, month: chosen, day })} />
      {/snippet}
    </ScrollArea>
  </div>
</div>

<style>
  .book-page { display: contents; }
  .rows { display: grid; gap: 2px; padding: 2px 0 4px; }
  .nothing { margin: 2px 0 4px 8px; font: 500 17px var(--font-text); color: var(--ink-secondary); }
  .pills { display: flex; gap: 4px; margin-bottom: 6px; }
  .pills button { height: 26px; padding: 0 12px; border: 1px solid var(--line-default); border-radius: 13px; background: var(--bg-surface); cursor: pointer; font: 700 12px var(--font-text); color: var(--ink-secondary); }
  .pills button.on { color: var(--ink-on-fill); background: var(--accent-sky); border-color: var(--accent-sky); }
</style>
