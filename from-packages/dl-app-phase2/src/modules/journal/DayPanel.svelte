<script lang="ts">
  // The Day page in the Panel: one day's Top 3 and log, with the open line
  // pinned under the list. ‹ › walks through days; past and planned days
  // work the same way as today.
  import { counts, intention, isClosed, isInTop3, log, top3, top3Slots } from '../../core/format/day';
  import type { PageProps } from '../../core/modules';
  import { addDays, longDate, shortDate } from '../../core/rules/time';
  import DayRow from '../../journal/DayRow.svelte';
  import OpenLine from '../../journal/OpenLine.svelte';
  import ScrollArea from '../../ui/ScrollArea.svelte';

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
  <div class="top">
    <span class="kind label-m" class:past={kind === 'Past day'} class:planned={kind === 'Planned'}>{kind}</span>
    <span class="dots" aria-label="Level 2 of 3">●●○</span>
    <span class="full label-s" title="The Full page arrives in Phase 5">Open full page ›</span>
  </div>

  <div class="heading">
    <div>
      <h1 class="title-l">{longDate(date)}</h1>
      <p class="meta label-s">
        {count.open} open · {count.logged} logged{#if doc && isClosed(doc)} · closed{/if}
      </p>
      {#if line}<p class="intention">{line}</p>{/if}
    </div>
    <nav class="walk" aria-label="Other days">
      <button onclick={() => go(addDays(date, -1))} title={shortDate(addDays(date, -1))} aria-label="Day before">‹</button>
      <button class="today label-m" disabled={date === ctx.today} onclick={() => go(ctx.today)}>Today</button>
      <button onclick={() => go(addDays(date, 1))} title={shortDate(addDays(date, 1))} aria-label="Day after">›</button>
    </nav>
  </div>

  <ScrollArea>
    {#if empty}
      <p class="empty body-s">{date < ctx.today ? 'Nothing was logged this day.' : 'A fresh page. Write the first line below.'}</p>
    {:else}
      <div data-rows role="list">
        {#if top.length}
          <h2 class="label-m">Top 3</h2>
          {#each top as { entry } (entry.id)}
            <DayRow {entry} {date} {ctx} rank={rankOf(entry.id)} inTop3={rankOf(entry.id) !== undefined} {slots}
              editing={editing === entry.id} onedit={(on) => (editing = on ? entry.id! : null)} />
          {/each}
        {/if}
        {#if rest.length}
          <h2 class="label-m">Log</h2>
          {#each rest as { entry } (entry.id)}
            <DayRow {entry} {date} {ctx} inTop3={doc ? isInTop3(doc, entry.id!) : false} {slots}
              editing={editing === entry.id} onedit={(on) => (editing = on ? entry.id! : null)} />
          {/each}
        {/if}
      </div>
    {/if}

    {#snippet footer()}
      <OpenLine today={ctx.today} {date} autofocus onup={editLast}
        onsave={(mark, text, ignoreDate) => ctx.run('entry.add', { date, mark, text, ignoreDate })} />
      <p class="hint label-s">↑ ↓ rows · Space done · E edit · T Top 3 · M move · # tag · Tab changes the mark</p>
    {/snippet}
  </ScrollArea>
</div>

<style>
  .page { flex: 1; min-height: 0; display: flex; flex-direction: column; gap: var(--space-3); }
  .top { display: flex; align-items: center; gap: 12px; }
  .kind { padding: 3px 12px; color: var(--ink-on-fill); background: var(--accent-sky); border-radius: var(--radius-chip); }
  .kind.past { color: var(--ink-primary); background: var(--journal-divider); }
  .kind.planned { color: var(--accent-sky-deep); background: var(--accent-sky-soft); }
  .dots { color: var(--accent-sky); letter-spacing: 2px; font-size: 11px; }
  .full { margin-left: auto; color: var(--ink-placeholder); }

  .heading { display: flex; justify-content: space-between; gap: 16px; }
  h1 { margin: 0; }
  .meta { margin: 2px 0 0; color: var(--ink-secondary); }
  .intention { margin: 6px 0 0; font: 400 20px/1.3 var(--font-hand); color: var(--ink-primary); }
  .walk { display: flex; align-items: center; gap: 4px; align-self: flex-start; }
  .walk button {
    height: 30px;
    min-width: 30px;
    padding: 0 10px;
    border: 1px solid var(--line-default);
    border-radius: 15px;
    background: var(--bg-surface);
    cursor: pointer;
    font: 600 16px/1 var(--font-text);
  }
  .walk .today { font-size: 13px; }
  .walk button:hover:not(:disabled) { background: var(--accent-sky-soft); border-color: var(--accent-sky); }
  .walk button:disabled { color: var(--ink-placeholder); cursor: default; }

  h2 { margin: 12px 4px 4px; color: var(--ink-secondary); }
  h2:first-child { margin-top: 0; }
  [data-rows] { display: grid; gap: var(--space-1); padding: 2px 3px 4px; }
  .empty { margin: 0; padding: 22px; text-align: center; color: var(--ink-secondary); border: 1px dashed var(--line-default); border-radius: 12px; }
  .hint { margin: 6px 4px 0; color: var(--ink-secondary); }
</style>
