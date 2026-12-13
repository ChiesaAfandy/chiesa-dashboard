<script lang="ts">
  // The Quick view under the Today card: the rest of today's log (everything
  // that is not in the Top 3). Widgets never scroll: four rows, then "+N more".
  import { pageCtx, run } from '../../boot.svelte';
  import { log } from '../../core/format/day';
  import Row from '../../journal/Row.svelte';
  import { journal } from '../../state/journal.svelte';
  import { ui } from '../../state/ui.svelte';

  const MAX = 4; // what fits above the clock
  const doc = $derived(journal.days[journal.today]);
  const rows = $derived(doc ? log(doc).filter((e) => e.entry.indent === 0) : []);
</script>

{#if rows.length && !ui.adding}
  <section class="card" data-hit>
    <h2 class="title-m">Today <span>· the rest of the log</span></h2>
    <div class="rows">
      {#each rows.slice(0, MAX) as { entry }, index (entry.id ?? index)}
        <Row {entry} today={journal.today} onopen={() => pageCtx.open('journal', 'day')} ontoggle={() => run('entry.done', { date: journal.today, id: entry.id })} />
      {/each}
    </div>
    {#if rows.length > MAX}
      <button class="more label-m" onclick={() => pageCtx.open('journal', 'day')}>+{rows.length - MAX} more · Open panel ›</button>
    {/if}
  </section>
{/if}

<style>
  .card {
    padding: 18px 20px 14px;
    background: rgb(255 255 255 / 0.9);
    border: 1px solid var(--line-soft);
    border-radius: var(--radius-glass);
    box-shadow: var(--shadow-card);
  }
  h2 { margin: 0 0 8px 4px; }
  h2 span { color: var(--ink-secondary); font-weight: 400; }
  .rows :global(.row) { min-height: 34px; font-size: 15px; }
  .more { margin: 6px 4px 0; padding: 0; border: none; background: none; cursor: pointer; color: var(--accent-sky-deep); }
  .more:hover { text-decoration: underline; }
</style>
