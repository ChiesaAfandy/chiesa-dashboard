<script lang="ts">
  import { showTime } from '../../core/rules/showtime.svelte';
  // The Day page in the Panel (Figma "Day · Panel · default" and "another
  // date"): Top 3 and the Log, the routines asked for that day, and the open
  // line pinned under the list. Past and planned days work the same way; the
  // ‹ · Today · › chips and a note show when you are on another day.
  import { dayLines, isClosed, isInTop3, top3Slots } from '../../core/format/day';
  import { getMeta } from '../../core/format/doc';
  import type { PageProps } from '../../core/modules';
  import { addDays, longDate, shortDate } from '../../core/rules/time';
  import EmptyCard from './parts/EmptyCard.svelte';
  import JournalRow from './parts/JournalRow.svelte';
  import OpenLine from './parts/OpenLine.svelte';
  import PageHead from './parts/PageHead.svelte';
  import Section from './parts/Section.svelte';
  import ScrollArea from '../../ui/ScrollArea.svelte';
  import TodayStrip from './parts/TodayStrip.svelte';

  let { ctx, date: shown }: PageProps = $props();

  const date = $derived(shown ?? ctx.today);
  $effect(() => {
    void ctx.ensureDay(date);
  });

  const doc = $derived(ctx.day(date));
  // One log in the order it was written (report 26 Nov): Top 3 lines keep their place, marked ① ② ③.
  const rest = $derived(doc ? dayLines(doc) : []);
  const slots = $derived(doc ? top3Slots(doc) : []);
  const kind = $derived(date === ctx.today ? 'Today' : date < ctx.today ? 'Past day' : 'Planned');
  const empty = $derived(!rest.length);

  // "3 open · 1 moved · close the day at 21:00" (Figma), or what the day became.
  const meta = $derived.by(() => {
    const tasks = rest.map((e) => e.entry).filter((e) => e.mark === 'task' && e.indent === 0);
    const count = (state: string) => tasks.filter((t) => t.state === state).length;
    const closed = doc && isClosed(doc) ? getMeta(doc, 'closed') : undefined;
    const parts =
      date < ctx.today
        ? ['Past day', `${count('done')} done`, `${count('moved') + count('scheduled')} moved on`]
        : [`${count('open')} open`, ...(count('moved') ? [`${count('moved')} moved`] : [])];
    if (closed && /T/.test(closed)) parts.push(`closed at ${closed.split('T')[1].replace('.', ':')}`);
    else if (date === ctx.today) parts.push(`close the day at ${showTime(ctx.clock.closeFrom)}`);
    return parts.join(' · ');
  });

  let editing = $state<string | null>(null);
  function go(to: string) {
    editing = null;
    ctx.open('journal', 'day', to);
  }
  function rankOf(id: string | undefined) {
    const index = slots.findIndex(({ entry }) => entry.id === id);
    return index < 0 ? undefined : index + 1;
  }
  function editLast() {
    const last = [...rest].reverse().find(({ entry }) => entry.mark !== 'focus');
    if (last?.entry.id) editing = last.entry.id;
  }
  const short = (d: string) => shortDate(d).replace(/ \w+$/, ''); // "Sun 9"
</script>

<div class="page">
  <PageHead {ctx} onfull={() => ctx.openFull('day', date)} tag={kind} title={longDate(date)} {meta}
    note={date < ctx.today ? 'Looking back. Adding a line here writes to that day.' : date > ctx.today ? 'Planning ahead. Adding a line here writes to that day.' : ''}
    nav={{ back: () => go(addDays(date, -1)), home: () => go(ctx.today), next: () => go(addDays(date, 1)), backLabel: short(addDays(date, -1)), homeLabel: 'Today', nextLabel: short(addDays(date, 1)), atHome: date === ctx.today }} />
  {#if date <= ctx.today}<TodayStrip {ctx} {date} />{/if}

  <ScrollArea>
    {#if empty}
      <EmptyCard text={date < ctx.today ? 'Nothing was logged this day.' : 'Nothing logged yet.'} />
    {:else}
      <div data-rows role="list">
        {#if rest.length}
          <Section title="Log" />
          {#each rest as { entry, line } (entry.id ?? `l${line}`)}
            <JournalRow {entry} {date} {ctx} rank={rankOf(entry.id)} inTop3={doc ? isInTop3(doc, entry.id!) : false} {slots}
              editing={editing === entry.id} onedit={(on) => (editing = on ? entry.id! : null)} />
          {/each}
        {/if}
      </div>
    {/if}

    {#snippet footer()}
      <OpenLine today={ctx.today} {date} autofocus onup={editLast}
        onsave={(mark, text, ignoreDate, day) => ctx.run('entry.add', { date, mark, text, ignoreDate, day })} />
    {/snippet}
  </ScrollArea>
</div>

<style>
  .page { flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 14px; }
  [data-rows] { display: grid; gap: 4px; padding: 2px 0 4px; }
</style>
