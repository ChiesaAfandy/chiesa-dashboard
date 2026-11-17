<script lang="ts">
  // Someday: ideas with no date. Nothing here expires. › "Plan it" sends one
  // to a month or a day; it stays here as "planned" (Picked lately).
  import type { PageProps } from '../../core/modules';
  import EmptyCard from '../../journal/EmptyCard.svelte';
  import JournalRow from '../../journal/JournalRow.svelte';
  import OpenLine from '../../journal/OpenLine.svelte';
  import PageHead from '../../journal/PageHead.svelte';
  import Row from '../../journal/Row.svelte';
  import Section from '../../journal/Section.svelte';
  import ScrollArea from '../../ui/ScrollArea.svelte';
  import { someday } from './lists';
  import { monthName, shortDate } from '../../core/rules/time';

  let { ctx }: PageProps = $props();
  $effect(() => {
    void ctx.ensurePage('someday');
  });

  const lists = $derived(someday(ctx.page('someday')));
  let editing = $state<string | null>(null);
  /** "now in November", "on Fri 21". */
  function nowIn(link?: string) {
    if (!link) return '';
    if (/^\d{4}-\d{2}$/.test(link)) return `now in ${monthName(link, ctx.today)}`;
    if (/^\d{4}-\d{2}-\d{2}$/.test(link)) return `on ${shortDate(link)}`;
    return '';
  }
</script>

<div class="page">
  <PageHead onfull={() => ctx.openFull('someday')} tag="Someday" title="Someday" meta="Whims, wishes and ideas. No dates, no pressure." />

  <ScrollArea>
    {#if !lists.ideas.length && !lists.picked.length}
      <EmptyCard text="Ideas without a date go here: things you'd like to do one day. Write the first one below." />
    {:else}
      <div data-rows role="list">
        <Section title="Ideas" />
        {#each lists.ideas as { entry } (entry.id)}
          <JournalRow {entry} date="someday" {ctx} planLink editing={editing === entry.id} onedit={(on) => (editing = on ? entry.id! : null)} />
        {/each}
        {#if lists.picked.length}
          <Section title="Picked lately" />
          {#each lists.picked as { entry } (entry.id)}
            <Row {entry} today={ctx.today} wentLabel={nowIn(entry.link)} />
          {/each}
        {/if}
      </div>
    {/if}

    {#snippet footer()}
      <OpenLine today={ctx.today} marks={['task']} noDates placeholder="write an idea…"
        onsave={(mark, text) => ctx.run('entry.add', { date: 'someday', mark, text })} />
    {/snippet}
  </ScrollArea>
</div>

<style>
  .page { flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 14px; }
  [data-rows] { display: grid; gap: var(--space-1); padding: 2px 3px 4px; }
</style>
