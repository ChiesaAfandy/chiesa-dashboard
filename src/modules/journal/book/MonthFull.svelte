<script lang="ts">
  // Month · Full page (Figma "Month · Full page"). Left: the calendar, Coming
  // up and the open line (pick a date to write to that day). Right: this
  // month's Top 3, Also this month, and what waits in the Future log for this
  // month ("put on today").
  import { previousMonth } from '../../../core/commands/month';
  import { top3Slots } from '../../../core/format/day';
  import type { DateItem, PageProps } from '../../../core/modules';
  import { monthPlace } from '../../../core/places';
  import { dateOf, isoDate, monthName, nextMonth, shortDate } from '../../../core/rules/time';
  import BookHead from '../../../journal/BookHead.svelte';
  import DateDiamonds from '../../../journal/DateDiamonds.svelte';
  import DateRow from '../../../journal/DateRow.svelte';
  import JournalRow from '../../../journal/JournalRow.svelte';
  import OpenLine from '../../../journal/OpenLine.svelte';
  import Row from '../../../journal/Row.svelte';
  import Section from '../../../journal/Section.svelte';
  import ScrollArea from '../../../ui/ScrollArea.svelte';
  import { futureMonth, monthAlso, monthTop3 } from '../lists';

  let { ctx, date: shown }: PageProps = $props();

  const month = $derived((shown ?? ctx.today).slice(0, 7));
  const place = $derived(monthPlace(month));
  const first = $derived(`${month}-01`);
  const last = $derived(isoDate(new Date(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0, 12)));
  const thisMonth = $derived(ctx.today.slice(0, 7));
  $effect(() => {
    void ctx.ensurePage(place);
    void ctx.ensurePage('future');
  });

  let coming = $state<DateItem[]>([]);
  let dots = $state<Record<string, number>>({});
  $effect(() => {
    void ctx.version;
    void ctx.between(month === thisMonth ? ctx.today : first, last).then((items) => (coming = items.filter((i) => i.kind !== 'task' || i.date > ctx.today)));
    void ctx.loggedDays(first, last).then((found) => (dots = found));
  });

  const doc = $derived(ctx.page(place));
  const top = $derived(monthTop3(doc));
  const also = $derived(monthAlso(doc));
  const slots = $derived(doc ? top3Slots(doc) : []);
  const waiting = $derived(futureMonth(ctx.page('future'), month).filter(({ entry }) => entry.mark !== 'task' || entry.state === 'open'));
  const tasks = $derived([...top, ...also].map((e) => e.entry).filter((e) => e.mark === 'task'));
  const meta = $derived(`${Object.keys(dots).length} of ${Number(last.slice(8))} days logged · ${tasks.filter((t) => t.state === 'done').length} of ${tasks.length} month tasks done`);

  let picked = $state<string | undefined>();
  let editing = $state<string | null>(null);
  const pick = (d: string) => (picked === d ? ctx.openFull('day', d) : (picked = d));
  const go = (m: string) => ctx.openFull('month', `${m}-01`);
  const rankOf = (id?: string) => {
    const index = slots.findIndex(({ entry }) => entry.id === id);
    return index < 0 ? undefined : index + 1;
  };
  const short = (m: string) => monthName(m, ctx.today).slice(0, 3);
</script>

<div class="book-page">
  <div class="left">
    <BookHead tag="Month" title={dateOf(first).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })} {meta}
      nav={{ back: () => go(previousMonth(month)), home: () => go(thisMonth), next: () => go(nextMonth(first)), backLabel: short(previousMonth(month)), homeLabel: 'This month', nextLabel: short(nextMonth(first)), atHome: month === thisMonth }} />
    <Section title="Calendar" />
    <div class="cal"><DateDiamonds {month} today={ctx.today} {dots} selected={picked} size={38} wide onpick={pick} /></div>
    <ScrollArea>
      <Section title="Coming up" />
      {#each coming as item (item.date + item.title + (item.id ?? ''))}
        <DateRow {item} onopen={() => ctx.openFull('day', item.date)} />
      {:else}
        <p class="nothing">Nothing planned on a date yet.</p>
      {/each}
      {#snippet footer()}
        {#if picked}<p class="hint">{shortDate(picked)} · click another date to change it, or again to open the day.</p>{/if}
        <OpenLine today={ctx.today} marks={['task', 'event', 'note']} months target={picked ? shortDate(picked) : undefined}
          onclearTarget={() => (picked = undefined)} placeholder="write a plan…"
          onsave={(mark, text, ignoreDate, day) => ctx.run('entry.add', { date: place, mark, text, ignoreDate, day: day ?? picked })} />
      {/snippet}
    </ScrollArea>
  </div>

  <div class="right">
    <ScrollArea>
      <div class="rows" data-rows role="list">
        <Section title="This month" />
        {#each top as { entry } (entry.id)}
          <JournalRow {entry} date={place} {ctx} rank={rankOf(entry.id)} inTop3={rankOf(entry.id) !== undefined} {slots} editing={editing === entry.id} onedit={(on) => (editing = on ? entry.id! : null)} />
        {:else}
          <p class="nothing">No Top 3 for the month yet. Hover a line in Also this month and press ①.</p>
        {/each}
        <Section title="Also this month" />
        {#each also as { entry } (entry.id)}
          <JournalRow {entry} date={place} {ctx} {slots} editing={editing === entry.id} onedit={(on) => (editing = on ? entry.id! : null)} />
        {:else}
          <p class="nothing">Nothing yet. Write it on the left without picking a date.</p>
        {/each}
        {#if waiting.length}
          <Section title="From the Future log" />
          {#each waiting as { entry } (entry.id)}
            <div class="waiting">
              <Row {entry} today={ctx.today} />
              <button onclick={() => ctx.run('entry.move', { date: 'future', id: entry.id, to: ctx.today })}>put on today</button>
            </div>
          {/each}
        {/if}
        <p class="note">Unfinished month tasks are offered again when {monthName(nextMonth(first), ctx.today)} starts.</p>
      </div>
    </ScrollArea>
  </div>
</div>

<style>
  .book-page { display: contents; }
  .cal { flex: none; margin-bottom: 8px; }
  .rows { display: grid; gap: 4px; padding: 2px 0 4px; }
  .nothing { margin: 2px 4px; font: 500 14px var(--font-text); color: var(--ink-secondary); }
  .hint { margin: 0 0 6px; font: 500 12px var(--font-text); color: var(--ink-secondary); }
  .waiting { position: relative; }
  .waiting :global(.row) { color: var(--ink-placeholder); }
  .waiting button { position: absolute; right: 8px; top: 11px; padding: 0; border: none; background: none; cursor: pointer; font: 600 12px var(--font-text); color: var(--accent-sky-deep); }
  .note { margin: 10px 4px 0; font: 500 12px var(--font-text); color: var(--ink-secondary); }
</style>
