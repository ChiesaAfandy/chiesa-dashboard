<script lang="ts">
  import { showTime } from '../../core/rules/showtime.svelte';
  // The Day page in the Panel (Figma "Day · Panel · default" and "another
  // date"): Top 3 and the Log, the routines asked for that day, and the open
  // line pinned under the list. Past and planned days work the same way; the
  // ‹ · Today · › chips and a note show when you are on another day.
  import { TOP3, isClosed, isInTop3, log, top3, top3Slots } from '../../core/format/day';
  import { getMeta, sectionEntries } from '../../core/format/doc';
  import type { PageProps } from '../../core/modules';
  import { addDays, longDate, shortDate } from '../../core/rules/time';
  import EmptyCard from './parts/EmptyCard.svelte';
  import JournalRow from './parts/JournalRow.svelte';
  import OpenLine from './parts/OpenLine.svelte';
  import PageHead from './parts/PageHead.svelte';
  import Section from './parts/Section.svelte';
  import ScrollArea from '../../ui/ScrollArea.svelte';
  import RoutineTicks from './RoutineTicks.svelte';

  let { ctx, date: shown }: PageProps = $props();

  const date = $derived(shown ?? ctx.today);
  $effect(() => {
    void ctx.ensureDay(date);
  });

  const doc = $derived(ctx.day(date));
  const top = $derived(doc ? top3(doc) : []);
  // What is drawn under Top 3: its lines plus what is written under them (focus sessions).
  const topRows = $derived(doc ? sectionEntries(doc, TOP3) : []);
  const rest = $derived(doc ? log(doc) : []);
  const slots = $derived(doc ? top3Slots(doc) : []);
  const kind = $derived(date === ctx.today ? 'Today' : date < ctx.today ? 'Past day' : 'Planned');
  const empty = $derived(!top.length && !rest.length);

  // "3 open · 1 moved · close the day at 21:00" (Figma), or what the day became.
  const meta = $derived.by(() => {
    const tasks = [...top, ...rest].map((e) => e.entry).filter((e) => e.mark === 'task' && e.indent === 0);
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

  <ScrollArea>
    {#if empty}
      <EmptyCard text={date < ctx.today ? 'Nothing was logged this day.' : 'A fresh page. Write the first line below.'} />
    {:else}
      <div data-rows role="list">
        {#if topRows.length}
          <Section title="Top 3" />
          {#each topRows as { entry, line } (entry.id ?? `l${line}`)}
            <JournalRow {entry} {date} {ctx} rank={rankOf(entry.id)} inTop3={rankOf(entry.id) !== undefined} {slots}
              editing={editing === entry.id} onedit={(on) => (editing = on ? entry.id! : null)} />
          {/each}
        {/if}
        {#if rest.length}
          <Section title="Log" />
          {#each rest as { entry, line } (entry.id ?? `l${line}`)}
            <JournalRow {entry} {date} {ctx} inTop3={doc ? isInTop3(doc, entry.id!) : false} {slots}
              editing={editing === entry.id} onedit={(on) => (editing = on ? entry.id! : null)} />
          {/each}
        {/if}
      </div>
    {/if}
    <RoutineTicks {ctx} {date} />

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
