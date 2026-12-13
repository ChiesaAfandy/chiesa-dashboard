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

  let { ctx }: PageProps = $props();
  $effect(() => {
    void ctx.ensurePage('someday');
  });

  const lists = $derived(someday(ctx.page('someday')));
  let editing = $state<string | null>(null);
</script>

<div class="page">
  <PageHead tag="Someday" tone="later" title="Someday" meta="{lists.ideas.length} {lists.ideas.length === 1 ? 'idea' : 'ideas'} · nothing here expires" />

  <ScrollArea>
    {#if !lists.ideas.length && !lists.picked.length}
      <EmptyCard text="Ideas without a date go here: things you'd like to do one day. Write the first one below." />
    {:else}
      <div data-rows role="list">
        <Section title="Ideas" />
        {#each lists.ideas as { entry } (entry.id)}
          <JournalRow {entry} date="someday" {ctx} editing={editing === entry.id} onedit={(on) => (editing = on ? entry.id! : null)} />
        {/each}
        {#if lists.picked.length}
          <Section title="Picked lately" />
          {#each lists.picked as { entry } (entry.id)}
            <Row {entry} today={ctx.today} />
          {/each}
        {/if}
      </div>
    {/if}

    {#snippet footer()}
      <OpenLine today={ctx.today} marks={['task']} noDates placeholder="an idea for someday…"
        onsave={(mark, text) => ctx.run('entry.add', { date: 'someday', mark, text })} />
      <p class="hint label-s">Hover an idea: › plans it into a month or a day</p>
    {/snippet}
  </ScrollArea>
</div>

<style>
  .page { flex: 1; min-height: 0; display: flex; flex-direction: column; gap: var(--space-3); }
  [data-rows] { display: grid; gap: var(--space-1); padding: 2px 3px 4px; }
  .hint { margin: 6px 4px 0; color: var(--ink-secondary); }
</style>
