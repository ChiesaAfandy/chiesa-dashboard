<script lang="ts">
  // The Day page in the Panel: one day's Top 3 and log, with the open line
  // pinned under the list. ‹ › walks through days; past and planned days
  // work the same way as today.
  import { counts, intention, isClosed, isInTop3, log, top3, top3Slots } from '../../core/format/day';
  import type { PageProps } from '../../core/modules';
  import { addDays, longDate, shortDate } from '../../core/rules/time';
  import JournalRow from '../../journal/JournalRow.svelte';
  import OpenLine from '../../journal/OpenLine.svelte';
  import ScrollArea from '../../ui/ScrollArea.svelte';
  import EmptyCard from '../../journal/EmptyCard.svelte';
  import PageHead from '../../journal/PageHead.svelte';
  import Section from '../../journal/Section.svelte';
  import RoutineTicks from './RoutineTicks.svelte';

  let { ctx, date: shown }: PageProps = $props();

  const date = $derived(shown ?? ctx.today);
  $effect(() => {
    void ctx.ensureDay(date);
  });

  const doc = $derived(ctx.day(date));
  const top = $derived(doc ? top3(doc) : []);
  const rest = $derived(doc ? log(doc) : []);
  const slots = $derived(doc ? top3Slots(doc) : []);
  const count = $derived(doc ? counts(doc) : { open: 0, logged: 0 });
  const kind = $derived(date === ctx.today ? 'Today' : date < ctx.today ? 'Past day' : 'Planned');
  const line = $derived((doc && intention(doc)) || (date >= ctx.today ? ctx.intentionFor(date) : ''));
  const empty = $derived(!top.length && !rest.length);

  let editing = $state<string | null>(null);

  function go(to: string) {
    editing = null;
    ctx.open('journal', 'day', to);
  }

  /** The Top 3 rank shown on a row: only tasks holding a slot get a number. */
  function rankOf(id: string | undefined) {
    const index = slots.findIndex(({ entry }) => entry.id === id);
    return index < 0 ? undefined : index + 1;
  }

  function editLast() {
    const last = [...rest].reverse().find(({ entry }) => entry.mark !== 'focus');
    if (last?.entry.id) editing = last.entry.id;
  }
</script>

<div class="page">
  <PageHead tag={kind} tone={kind === 'Today' ? 'now' : kind === 'Past day' ? 'past' : 'later'} title={longDate(date)}
    meta="{count.open} open · {count.logged} logged{doc && isClosed(doc) ? ' · closed' : ''}" intention={line}
    nav={{ back: () => go(addDays(date, -1)), home: () => go(ctx.today), next: () => go(addDays(date, 1)), homeLabel: 'Today', atHome: date === ctx.today, backTitle: shortDate(addDays(date, -1)), nextTitle: shortDate(addDays(date, 1)) }} />

  <ScrollArea>
    {#if empty}
      <EmptyCard text={date < ctx.today ? 'Nothing was logged this day.' : 'A fresh page. Write the first line below.'} />
    {:else}
      <div data-rows role="list">
        {#if top.length}
          <Section title="Top 3" />
          {#each top as { entry } (entry.id)}
            <JournalRow {entry} {date} {ctx} rank={rankOf(entry.id)} inTop3={rankOf(entry.id) !== undefined} {slots}
              editing={editing === entry.id} onedit={(on) => (editing = on ? entry.id! : null)} />
          {/each}
        {/if}
        {#if rest.length}
          <Section title="Log" />
          {#each rest as { entry } (entry.id)}
            <JournalRow {entry} {date} {ctx} inTop3={doc ? isInTop3(doc, entry.id!) : false} {slots}
              editing={editing === entry.id} onedit={(on) => (editing = on ? entry.id! : null)} />
          {/each}
        {/if}
      </div>
    {/if}
    <RoutineTicks {ctx} {date} />

    {#snippet footer()}
      <OpenLine today={ctx.today} {date} autofocus onup={editLast}
        onsave={(mark, text, ignoreDate) => ctx.run('entry.add', { date, mark, text, ignoreDate })} />
      <p class="hint label-s">↑ ↓ rows · Space done · E edit · T Top 3 · M move · # tag · Tab changes the mark</p>
    {/snippet}
  </ScrollArea>
</div>

<style>
  .page { flex: 1; min-height: 0; display: flex; flex-direction: column; gap: var(--space-3); }
  [data-rows] { display: grid; gap: var(--space-1); padding: 2px 3px 4px; }
  .hint { margin: 6px 4px 0; color: var(--ink-secondary); }
</style>
