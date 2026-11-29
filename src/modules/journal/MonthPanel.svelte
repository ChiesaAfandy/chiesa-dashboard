<script lang="ts">
  // Month · Panel (1.2.9): the short version of the full page. This month's Focus and Targets, the
  // last days you put lines on the month (the record), and the month's tasks (priorities first, then
  // by tag). "Full page ›" has every day, the add line per day, and Start December.
  import { previousMonth } from './commands/month';
  import { top3Slots } from '../../core/format/day';
  import { picksOf } from '../../core/format/onMonth';
  import type { PageProps } from '../../core/modules';
  import type { Entry } from '../../core/model';
  import { monthPlace } from '../../core/places';
  import { addDays, dateOf, monthName, nextMonth, shortDate } from '../../core/rules/time';
  import JournalRow from './parts/JournalRow.svelte';
  import OpenLine from './parts/OpenLine.svelte';
  import PageHead from './parts/PageHead.svelte';
  import Section from './parts/Section.svelte';
  import ThisMonth from './parts/ThisMonth.svelte';
  import Mark from '../../ui/Mark.svelte';
  import ScrollArea from '../../ui/ScrollArea.svelte';
  import { monthStory } from './parts/monthStory';
  import { monthAlso, monthTop3, routines } from './lists';

  let { ctx, date: shown }: PageProps = $props();
  const month = $derived((shown ?? ctx.today).slice(0, 7));
  const place = $derived(monthPlace(month));
  const first = $derived(`${month}-01`);
  const thisMonth = $derived(ctx.today.slice(0, 7));
  $effect(() => {
    void ctx.ensurePage(place);
    void ctx.ensurePage('routines');
    for (let d = first; d.startsWith(month); d = addDays(d, 1)) void ctx.ensureDay(d);
  });
  const doc = $derived(ctx.page(place));
  const weeks = $derived((void ctx.version, monthStory(month, ctx.today, picksOf(doc), (d) => ctx.day(d), routines(ctx.page('routines')))));
  /** The last five days with lines on the month, up to today. */
  const lately = $derived(weeks.flatMap((w) => w.days).filter((d) => d.lines.length && !d.ahead).slice(-5));
  const top = $derived(monthTop3(doc));
  const also = $derived(monthAlso(doc));
  const slots = $derived(doc ? top3Slots(doc) : []);
  const tasks = $derived([...top, ...also].map((e) => e.entry).filter((e) => e.mark === 'task'));
  const meta = $derived(`${picksOf(doc).length} on the month · ${tasks.filter((t) => t.state === 'done').length} of ${tasks.length} month tasks done`);
  let editing = $state<string | null>(null);
  const rankOf = (id?: string) => {
    const index = slots.findIndex(({ entry }) => entry.id === id);
    return index < 0 ? undefined : index + 1;
  };
  const mark = (e: Entry) => (e.mark === 'task' ? (e.state === 'done' ? 'done' : e.state === 'moved' ? 'moved' : 'task') : e.mark) as 'task' | 'done' | 'moved' | 'event' | 'note' | 'mood';
  const go = (to: string) => { editing = null; ctx.open('journal', 'month', `${to}-01`); };
  const short = (m: string) => monthName(m, ctx.today).split(' ')[0].slice(0, 3);
</script>

<div class="page">
  <PageHead {ctx} onfull={() => ctx.openFull('month', first)} tag="Month" title={dateOf(first).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })} {meta}
    nav={{ back: () => go(previousMonth(month)), home: () => go(thisMonth), next: () => go(nextMonth(first)), backLabel: short(previousMonth(month)), homeLabel: 'This month', nextLabel: short(nextMonth(first)), atHome: month === thisMonth }} />
  <ThisMonth {ctx} {month} />
  <ScrollArea>
    <div data-rows role="list">
      {#if lately.length}
        <Section title="Lately on the month" />
        {#each lately as day (day.date)}
          {#each day.lines as line, i (line.id)}
            <button class="rec" onclick={() => ctx.openFull('month', first)}>
              <span class="time">{i === 0 ? day.label : ''}</span>
              <span class="glyph"><Mark mark={mark(line)} size={12} /></span>
              <span class="text" class:done={line.state === 'done'}>{line.text}</span>
            </button>
          {/each}
        {/each}
      {/if}
      <Section title="Tasks this month" />
      {#each top as { entry } (entry.id)}
        <JournalRow {entry} date={place} {ctx} rank={rankOf(entry.id)} inTop3={rankOf(entry.id) !== undefined} {slots} editing={editing === entry.id} onedit={(on) => (editing = on ? entry.id! : null)} />
      {/each}
      {#each also as { entry } (entry.id)}
        <JournalRow {entry} date={place} {ctx} {slots} editing={editing === entry.id} onedit={(on) => (editing = on ? entry.id! : null)} />
      {/each}
      {#if !top.length && !also.length}<p class="nothing">Nothing planned for {monthName(month, ctx.today)} yet.</p>{/if}
    </div>
    {#snippet footer()}
      <OpenLine today={ctx.today} marks={['task', 'event', 'note']} months placeholder="add to {monthName(month, ctx.today).split(' ')[0]}…"
        onsave={(mark, text, ignoreDate, day) => ctx.run('entry.add', { date: place, mark, text, ignoreDate, day })} />
    {/snippet}
  </ScrollArea>
</div>

<style>
  .page { flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 10px; }
  [data-rows] { display: grid; gap: 2px; padding: 2px 0 4px; }
  .rec { display: flex; align-items: flex-start; gap: 12px; min-height: 28px; padding: 4px 8px 4px 0; border: 0; border-radius: var(--radius-row); background: none; cursor: pointer; text-align: left; font: 500 15px/1.3 var(--font-text); color: var(--ink-primary); }
  .rec:hover { background: color-mix(in srgb, var(--accent-sky-soft) 60%, transparent); }
  .time { width: 62px; flex: none; padding-top: 2px; text-align: right; font: 600 12px var(--font-text); color: var(--ink-secondary); white-space: nowrap; }
  .glyph { width: 12px; flex: none; padding-top: 2px; display: grid; place-items: center; color: var(--ink-secondary); }
  .text { flex: 1; min-width: 0; }
  .text.done { color: var(--done-text); }
  .nothing { margin: 2px 4px; font: 500 14px var(--font-text); color: var(--ink-secondary); }
</style>
