<script lang="ts">
  // Someday · Full page (Figma "Someday · Full page"). Left: the ideas with
  // "plan it" and the open line. Right: Picked lately and how it works.
  import type { PageProps } from '../../../core/modules';
  import { monthName, shortDate } from '../../../core/rules/time';
  import BookHead from '../../../journal/BookHead.svelte';
  import EmptyCard from '../../../journal/EmptyCard.svelte';
  import JournalRow from '../../../journal/JournalRow.svelte';
  import OpenLine from '../../../journal/OpenLine.svelte';
  import Row from '../../../journal/Row.svelte';
  import Section from '../../../journal/Section.svelte';
  import ScrollArea from '../../../ui/ScrollArea.svelte';
  import { someday } from '../lists';

  let { ctx }: PageProps = $props();
  $effect(() => {
    void ctx.ensurePage('someday');
  });
  const lists = $derived(someday(ctx.page('someday')));
  let editing = $state<string | null>(null);
  const nowIn = (link?: string) => (!link ? '' : /^\d{4}-\d{2}$/.test(link) ? `now in ${monthName(link, ctx.today)}` : /^\d{4}-\d{2}-\d{2}$/.test(link) ? `on ${shortDate(link)}` : '');
</script>

<div class="book-page">
  <div class="left">
    <BookHead tag="Someday" title="Someday" meta="Whims, wishes and ideas. No dates, no pressure." />
    <ScrollArea>
      {#if lists.ideas.length}
        <div class="rows" data-rows role="list">
          <Section title="Ideas" />
          {#each lists.ideas as { entry } (entry.id)}
            <JournalRow {entry} date="someday" {ctx} planLink editing={editing === entry.id} onedit={(on) => (editing = on ? entry.id! : null)} />
          {/each}
        </div>
      {:else}
        <EmptyCard text="Ideas without a date go here: things you'd like to do one day." />
      {/if}
      {#snippet footer()}
        <OpenLine today={ctx.today} marks={['task']} noDates placeholder="write an idea…" onsave={(mark, text) => ctx.run('entry.add', { date: 'someday', mark, text })} />
      {/snippet}
    </ScrollArea>
  </div>
  <div class="right">
    <Section title="Picked lately" />
    {#each lists.picked as { entry } (entry.id)}
      <Row {entry} today={ctx.today} wentLabel={nowIn(entry.link)} />
    {:else}
      <p class="note">Nothing planned from here yet.</p>
    {/each}
    <Section title="How it works" />
    <p class="note">“Plan it” moves an idea into a month or a day of your choice; it stays here as picked.<br />Nothing here expires. Archive one only when it no longer sparks anything.</p>
  </div>
</div>

<style>
  .book-page { display: contents; }
  .rows { display: grid; gap: 4px; padding: 2px 0 4px; }
  .note { margin: 4px 4px 12px; font: 500 13px/1.5 var(--font-text); color: var(--ink-secondary); }
</style>
