<script lang="ts">
  // The Calendar's full page header (Figma 120/121): the month big, a line
  // under it, one tab bar, ‹ Today ›. Week and Agenda open as panels.
  import type { PageContext } from '../../../core/modules';
  import { dateOf, isoDate, nextMonth } from '../../../core/rules/time';

  let { ctx, month, active, sub }: { ctx: PageContext; month: string; active: 'month' | 'activity'; sub: string } = $props();

  const name = $derived(dateOf(`${month}-01`).toLocaleDateString('en-GB', { month: 'long' }));
  const year = $derived(month.slice(0, 4));
  const go = (m: string) => ctx.openFull(active, `${m}-01`, undefined, 'calendar');
  const prev = $derived.by(() => {
    const d = dateOf(`${month}-01`);
    d.setMonth(d.getMonth() - 1);
    return isoDate(d).slice(0, 7);
  });
  const TABS = [
    { id: 'month', name: 'Month' },
    { id: 'week', name: 'Week' },
    { id: 'agenda', name: 'Agenda' },
    { id: 'activity', name: 'Activity' },
  ];
  function tab(id: string) {
    if (id === 'month' || id === 'activity') ctx.openFull(id, `${month}-01`, undefined, 'calendar');
    else ctx.open('calendar', id);
  }
</script>

<header class="head" data-hit>
  <div class="title">
    <h1>{name} <span>{year}</span></h1>
    <p>{sub}</p>
  </div>
  <nav class="tabs" aria-label="Calendar pages">
    {#each TABS as t}<button class:on={t.id === active} onclick={() => tab(t.id)}>{t.name}</button>{/each}
  </nav>
  <div class="nav">
    <button onclick={() => go(prev)} aria-label="Month before">‹</button>
    <button class="wide" disabled={month === ctx.today.slice(0, 7)} onclick={() => go(ctx.today.slice(0, 7))}>Today</button>
    <button onclick={() => go(nextMonth(`${month}-01`))} aria-label="Month after">›</button>
  </div>
</header>

<style>
  .head { position: absolute; left: 72px; top: 96px; width: 1100px; display: flex; align-items: flex-start; gap: 24px; }
  .title { min-width: 440px; }
  h1 { margin: 0; font: 300 60px/1.1 var(--font-title); color: var(--ink-primary); white-space: nowrap; }
  h1 span { color: var(--ink-placeholder); }
  p { margin: 4px 2px 0; font: 500 14px var(--font-text); color: var(--ink-secondary); }
  .tabs { display: flex; gap: 2px; margin-top: 22px; padding: 4px; background: rgb(255 255 255 / 0.96); border: 1px solid var(--line-default); border-radius: 22px; box-shadow: var(--shadow-card); }
  .tabs button { height: 36px; padding: 0 26px; border: none; border-radius: 18px; background: none; cursor: pointer; font: 500 16px var(--font-title); color: var(--ink-primary); }
  .tabs button:hover { background: var(--accent-sky-soft); }
  .tabs button.on { background: var(--accent-sky); color: var(--ink-on-fill); }
  .nav { display: flex; gap: 4px; margin-top: 29px; }
  .nav button { width: 30px; height: 30px; border: 1px solid var(--line-default); border-radius: 15px; background: var(--bg-surface); cursor: pointer; font: 600 15px var(--font-text); color: var(--ink-primary); }
  .nav button.wide { width: 60px; font-size: 12px; }
  .nav button:disabled { color: var(--ink-placeholder); cursor: default; }
</style>
