<script lang="ts">
  // Someday · Full page (1.2.7, R9 §10, mock 29 Nov): plans that don't have a time yet, the far end
  // of the Journal's time axis (Timeline → Day → Month → Future → Someday). Collections (pages by
  // subject) belong to Notes, not here.
  //   Left   the ideas by tag (Me first), each with "since 21 Nov" or "waiting 3 months" and a
  //          visible Plan it…; the add line (an idea has no time, so only a tag).
  //   Right  Picked lately (where each one went), Let go (this year, Bring back), the numbers.
  // The method's filter is migration: Start the month asks "Still wanted?" of ideas waiting 3+ months.
  import type { PageProps } from '../../../core/modules';
  import type { Entry } from '../../../core/model';
  import { monthName, shortDate } from '../../../core/rules/time';
  import BookHead from '../parts/BookHead.svelte';
  import JournalRow from '../parts/JournalRow.svelte';
  import OpenLine from '../parts/OpenLine.svelte';
  import Section from '../parts/Section.svelte';
  import Mark from '../../../ui/Mark.svelte';
  import ScrollArea from '../../../ui/ScrollArea.svelte';
  import { someday, staleIdeas } from '../lists';

  let { ctx }: PageProps = $props();
  $effect(() => void ctx.ensurePage('someday'));
  const doc = $derived(ctx.page('someday'));
  const lists = $derived(someday(doc, ctx.today));
  const waiting = $derived(lists.ideas.filter(({ entry }) => entry.state === 'open'));
  const long = $derived(staleIdeas(doc, ctx.today, 999).length);
  let editing = $state<string | null>(null);

  const groups = $derived.by(() => {
    const order = ['me', ...ctx.tags.map((t) => t.key).filter((k) => k !== 'me')];
    const by = new Map<string, typeof lists.ideas>();
    for (const item of lists.ideas) {
      const key = item.entry.tag ?? 'me';
      by.set(key, [...(by.get(key) ?? []), item]);
    }
    const name = (key: string) => (key === 'me' ? 'Me' : (ctx.tags.find((t) => t.key === key)?.short ?? key));
    return [...by.keys()].sort((a, b) => (order.indexOf(a) + 1 || 99) - (order.indexOf(b) + 1 || 99)).map((key) => ({ key, name: name(key), items: by.get(key)! }));
  });
  const went = (e: Entry) => (!e.link ? '' : /^\d{4}-\d{2}$/.test(e.link) ? `→ ${monthName(e.link, ctx.today)}` : /^\d{4}-\d{2}-\d{2}$/.test(e.link) ? `→ ${shortDate(e.link)}` : `→ ${e.link}`);
  const meta = $derived(`${waiting.length} waiting · ${lists.picks} picked`);
</script>

<div class="book-page">
  <div class="left">
    <BookHead tag="Someday" title="Someday" {meta} />
    <ScrollArea>
      <div class="rows" data-rows role="list">
        {#each groups as group (group.key)}
          <h3 class="group">{group.name}</h3>
          {#each group.items as { entry } (entry.id)}
            <JournalRow {entry} date="someday" {ctx} planLink editing={editing === entry.id} onedit={(on) => (editing = on ? entry.id! : null)} />
          {/each}
        {:else}
          <p class="nothing">Nothing waiting.</p>
        {/each}
      </div>
      {#snippet footer()}
        <OpenLine today={ctx.today} marks={['task']} noDates bare placeholder="something for someday…" onsave={(mark, text) => ctx.run('entry.add', { date: 'someday', mark, text })} />
      {/snippet}
    </ScrollArea>
  </div>
  <div class="right">
    <ScrollArea>
      <Section title="Picked lately" />
      {#each lists.picked as { entry } (entry.id)}
        <div class="line">
          <span class="glyph"><Mark mark="moved" size={12} /></span>
          <span class="text">{entry.text}</span>
          <span class="went">{went(entry)}</span>
        </div>
      {:else}
        <p class="nothing">Nothing planned from here yet.</p>
      {/each}

      {#if lists.letGo.length}
        <Section title="Let go" />
        {#each lists.letGo as { entry } (entry.id)}
          <div class="line">
            <span class="time">{entry.archivedAt ? shortDate(entry.archivedAt.slice(0, 10)) : ''}</span>
            <span class="text gone">{entry.text}</span>
            <button class="back" onclick={() => ctx.run('someday.bringBack', { id: entry.id })}>Bring back</button>
          </div>
        {/each}
      {/if}

      <Section title="Someday in numbers" />
      <div class="numbers">
        <span><b>{waiting.length}</b>waiting</span>
        <span><b>{lists.picks}</b>picked</span>
        <span><b>{lists.letGo.length}</b>let go this year</span>
        <span><b>{long}</b>waiting 3+ months</span>
      </div>
    </ScrollArea>
  </div>
</div>

<style>
  .book-page { display: contents; }
  .rows { display: grid; gap: 2px; padding: 2px 0 4px; }
  .group { margin: 12px 0 2px; font: 700 12px var(--font-text); color: var(--ink-secondary); }
  .group:first-child { margin-top: 2px; }
  .nothing { margin: 6px 4px; font: 500 14px var(--font-text); color: var(--ink-placeholder); }
  .line { display: flex; align-items: center; gap: 12px; min-height: 34px; padding: 2px 8px 2px 0; font: 500 15px var(--font-text); color: var(--ink-primary); }
  .glyph { width: 14px; flex: none; display: grid; place-items: center; color: var(--ink-secondary); }
  .time { width: 78px; flex: none; text-align: right; font: 600 12px var(--font-text); color: var(--ink-secondary); white-space: nowrap; }
  .text { flex: 1; min-width: 0; }
  .gone { color: var(--ink-secondary); text-decoration: line-through; }
  .went { flex: none; font: 600 12px var(--font-text); color: var(--accent-sky-deep); white-space: nowrap; }
  .back { flex: none; height: 26px; padding: 0 10px; border: 1px solid var(--line-default); border-radius: var(--radius-chip); background: var(--bg-surface); cursor: pointer; font: 700 12px var(--font-text); color: var(--accent-sky-deep); }
  .back:hover { border-color: var(--accent-sky); }
  .numbers { display: flex; flex-wrap: wrap; gap: 8px 22px; margin: 2px 0 8px; }
  .numbers span { display: grid; font: 600 12px var(--font-text); color: var(--ink-secondary); }
  .numbers b { font: 400 30px/1.1 var(--font-title); color: var(--ink-primary); }
</style>
