<script lang="ts">
  // Someday · Panel (1.2.9): the short version of the full page. The ideas by tag, each with
  // "since / waiting n months" and Plan it…; Picked lately under them; the add line (words and a tag).
  import type { PageProps } from '../../core/modules';
  import JournalRow from './parts/JournalRow.svelte';
  import OpenLine from './parts/OpenLine.svelte';
  import PageHead from './parts/PageHead.svelte';
  import Section from './parts/Section.svelte';
  import Mark from '../../ui/Mark.svelte';
  import ScrollArea from '../../ui/ScrollArea.svelte';
  import { monthName, shortDate } from '../../core/rules/time';
  import type { Entry } from '../../core/model';
  import { someday } from './lists';

  let { ctx }: PageProps = $props();
  $effect(() => void ctx.ensurePage('someday'));
  const lists = $derived(someday(ctx.page('someday'), ctx.today));
  const waiting = $derived(lists.ideas.filter(({ entry }) => entry.state === 'open').length);
  let editing = $state<string | null>(null);
  const groups = $derived.by(() => {
    const order = ['me', ...ctx.tags.map((t) => t.key).filter((k) => k !== 'me')];
    const by = new Map<string, typeof lists.ideas>();
    for (const item of lists.ideas) by.set(item.entry.tag ?? 'me', [...(by.get(item.entry.tag ?? 'me') ?? []), item]);
    const name = (key: string) => (key === 'me' ? 'Me' : (ctx.tags.find((t) => t.key === key)?.short ?? key));
    return [...by.keys()].sort((a, b) => (order.indexOf(a) + 1 || 99) - (order.indexOf(b) + 1 || 99)).map((key) => ({ key, name: name(key), items: by.get(key)! }));
  });
  const went = (e: Entry) => (!e.link ? '' : /^\d{4}-\d{2}$/.test(e.link) ? `→ ${monthName(e.link, ctx.today)}` : /^\d{4}-\d{2}-\d{2}$/.test(e.link) ? `→ ${shortDate(e.link)}` : '');
</script>

<div class="page">
  <PageHead {ctx} onfull={() => ctx.openFull('someday')} tag="Someday" title="Someday" meta="{waiting} waiting · {lists.picks} picked" />
  <ScrollArea>
    <div data-rows role="list">
      {#each groups as group (group.key)}
        <h3 class="group">{group.name}</h3>
        {#each group.items as { entry } (entry.id)}
          <JournalRow {entry} date="someday" {ctx} planLink editing={editing === entry.id} onedit={(on) => (editing = on ? entry.id! : null)} />
        {/each}
      {:else}
        <p class="nothing">Nothing waiting.</p>
      {/each}
      {#if lists.picked.length}
        <Section title="Picked lately" />
        {#each lists.picked.slice(0, 3) as { entry } (entry.id)}
          <div class="line"><span class="glyph"><Mark mark="moved" size={12} /></span><span class="text">{entry.text}</span><span class="went">{went(entry)}</span></div>
        {/each}
      {/if}
    </div>
    {#snippet footer()}
      <OpenLine today={ctx.today} marks={['task']} noDates bare placeholder="something for someday…" onsave={(mark, text) => ctx.run('entry.add', { date: 'someday', mark, text })} />
    {/snippet}
  </ScrollArea>
</div>

<style>
  .page { flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 14px; }
  [data-rows] { display: grid; gap: 2px; padding: 2px 3px 4px; }
  .group { margin: 10px 0 2px; font: 700 12px var(--font-text); color: var(--ink-secondary); }
  .group:first-child { margin-top: 0; }
  .nothing { margin: 6px 4px; font: 500 14px var(--font-text); color: var(--ink-placeholder); }
  .line { display: flex; align-items: center; gap: 12px; min-height: 32px; padding: 2px 8px 2px 0; font: 500 14px var(--font-text); color: var(--ink-primary); }
  .glyph { width: 14px; flex: none; display: grid; place-items: center; color: var(--ink-secondary); }
  .text { flex: 1; min-width: 0; }
  .went { flex: none; font: 600 12px var(--font-text); color: var(--accent-sky-deep); white-space: nowrap; }
</style>
