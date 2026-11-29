<script lang="ts">
  // One month ahead in the Future log (1.2.9, shared by the full page and the panel): its targets with
  // "Add a target", the lines waiting for it, then what your days already hold in it (faint, date first).
  import type { DateItem, PageContext } from '../../../core/modules';
  import { monthPlace } from '../../../core/places';
  import { dateOf, monthName } from '../../../core/rules/time';
  import Icon from '../../../ui/Icon.svelte';
  import Mark from '../../../ui/Mark.svelte';
  import Tag from '../../../ui/Tag.svelte';
  import JournalRow from './JournalRow.svelte';
  import { futureMonth, monthTargets } from '../lists';

  let { ctx, month, dated }: { ctx: PageContext; month: string; dated: DateItem[] } = $props();
  $effect(() => void ctx.ensurePage(monthPlace(month)));
  const targets = $derived(monthTargets(ctx.page(monthPlace(month))));
  const lines = $derived(futureMonth(ctx.page('future'), month));
  const days = $derived(dated.filter((item) => item.date.startsWith(month)));
  let editing = $state<string | null>(null);
  let writing = $state<string | null>(null);
  function addTarget() {
    if (writing?.trim()) void ctx.run('month.target', { month, text: writing });
    writing = null;
  }
  const dayLabel = (d: string) => `${Number(d.slice(8))} ${dateOf(d).toLocaleDateString('en-GB', { weekday: 'short' })}`;
</script>

<h3 class="label">{monthName(month, ctx.today)}</h3>
{#if targets.length}
  <p class="sub">Target{targets.length > 1 ? 's' : ''}</p>
  {#each targets as { entry } (entry.id)}
    <JournalRow {entry} date={monthPlace(month)} {ctx} editing={editing === entry.id} onedit={(on) => (editing = on ? entry.id! : null)} />
  {/each}
{/if}
{#if writing !== null}
  <div class="write">
    <!-- svelte-ignore a11y_autofocus -->
    <input bind:value={writing} placeholder="a milestone for {monthName(month, ctx.today).split(' ')[0]}…" autofocus
      onkeydown={(e) => { if (e.key === 'Enter') addTarget(); if (e.key === 'Escape') writing = null; }} />
    <button class="key main" onclick={addTarget}>Add</button>
  </div>
{:else}
  <button class="key add" onclick={() => (writing = '')}><Icon name="plus" size={12} weight="bold" />Add a target</button>
{/if}
{#each lines as { entry } (entry.id)}
  <JournalRow {entry} date="future" {ctx} editing={editing === entry.id} onedit={(on) => (editing = on ? entry.id! : null)} />
{/each}
{#if days.length}
  <ol class="dated">
    {#each days as item (item.date + item.title + (item.id ?? ''))}
      <li>
        <span class="time">{dayLabel(item.date)}</span>
        <span class="glyph"><Mark mark={item.kind === 'task' ? 'task' : 'event'} size={12} /></span>
        <button class="text" onclick={() => ctx.openFull('day', item.date)}>{item.title}</button>
        {#if item.tag && item.tag !== 'me'}<Tag tag={item.tag} faint />{/if}
      </li>
    {/each}
  </ol>
{/if}
{#if !targets.length && !lines.length && !days.length && writing === null}<p class="nothing">Nothing planned yet.</p>{/if}

<style>
  .label { margin: 14px 0 4px; font: 700 12px var(--font-text); color: var(--ink-secondary); }
  .sub { margin: 2px 0 0; font: 700 12px var(--font-text); color: var(--accent-sky-deep); }
  .key { display: inline-flex; align-items: center; gap: 4px; height: 32px; padding: 0 10px; border: 1px solid var(--line-default); border-radius: var(--radius-chip); background: var(--bg-surface); cursor: pointer; font: 700 12px var(--font-text); color: var(--ink-secondary); }
  .key.main { border-color: var(--accent-sky); color: var(--accent-sky-deep); }
  .key.add { justify-self: start; margin: 2px 0 4px; border-style: dashed; border-color: var(--accent-sky); color: var(--accent-sky-deep); }
  .write { display: flex; gap: 8px; align-items: center; padding: 4px 0; }
  .write input { flex: 1; min-width: 0; height: 32px; padding: 0 8px; border: 1px solid var(--accent-sky); border-radius: var(--radius-chip); background: var(--bg-surface); color: var(--ink-primary); font: 500 15px var(--font-text); }
  .dated { margin: 2px 0 0; padding: 0; list-style: none; display: grid; gap: 2px; }
  .dated li { display: flex; align-items: flex-start; gap: 12px; min-height: 28px; padding: 4px 8px 4px 0; font: 500 15px/1.3 var(--font-text); }
  .dated .time { width: 62px; flex: none; padding-top: 2px; text-align: right; font: 600 12px var(--font-text); color: var(--ink-placeholder); white-space: nowrap; }
  .dated .glyph { width: 12px; flex: none; padding-top: 2px; display: grid; place-items: center; color: var(--ink-placeholder); }
  .dated .text { flex: 1; min-width: 0; min-height: 32px; padding: 0; border: 0; background: none; cursor: pointer; text-align: left; font: inherit; color: var(--ink-secondary); }
  .dated .text:hover { color: var(--accent-sky-deep); }
  .nothing { margin: 2px 0 4px 74px; font: 500 14px var(--font-text); color: var(--ink-placeholder); }
</style>
