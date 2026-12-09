<script lang="ts">
  // What is coming, day by day (Figma 124/126): each day a light band (today
  // sky) with "tomorrow / in 3 days / next week", its lines below. Days with
  // nothing are skipped. Two columns that flow (panel), or one column per
  // week (full page: This week · Next week · In 2 weeks).
  import type { PageContext } from '../../core/modules';
  import { addDays, shortDate } from '../../core/rules/time';
  import DateMark from './DateMark.svelte';
  import ItemLine from './ItemLine.svelte';
  import { brackets } from '../../core/rules/overlap';
  import { mondayOf, type DayInfo } from './items';

  let { ctx, days, byWeek = false, size = 16, onopen }: { ctx: PageContext; days: DayInfo[]; byWeek?: boolean; size?: number; onopen: (date: string) => void } = $props();

  const gap = (date: string) => Math.round((new Date(`${date}T12:00:00`).getTime() - new Date(`${ctx.today}T12:00:00`).getTime()) / 86_400_000);
  const when = (date: string) => {
    const n = gap(date);
    if (n === 0) return 'today';
    if (n === 1) return 'tomorrow';
    return mondayOf(date) === mondayOf(ctx.today) ? `in ${n} days` : mondayOf(date) === addDays(mondayOf(ctx.today), 7) ? 'next week' : `in ${n} days`;
  };
  const weeks = $derived.by(() => {
    const monday = mondayOf(ctx.today);
    const bucket = (d: string) => (d < addDays(monday, 7) ? 0 : d < addDays(monday, 14) ? 1 : 2);
    const names = ['This week', 'Next week', 'In 2 weeks'];
    return names.map((name, i) => {
      const from = addDays(monday, i * 7);
      return { name, range: `${shortDate(from).replace(/^\w+ /, '')} – ${shortDate(addDays(from, i === 2 ? 13 : 6)).replace(/^\w+ /, '')}`, days: days.filter((d) => bucket(d.date) === i) };
    });
  });
</script>

{#snippet day(d: DayInfo)}
  {@const clash = brackets(d.items)}
  <section class="day">
    <button class="band" class:today={d.date === ctx.today} onclick={() => onopen(d.date)}>
      <DateMark num={Number(d.date.slice(8))} size={24} today={d.date === ctx.today} closed={d.closed} />
      <b>{shortDate(d.date).replace(/ \w+$/, '')}</b>
      <span>{when(d.date)}</span>
    </button>
    {#each d.items as item, i (`${item.outside?.id ?? item.module}:${item.title}:${item.time ?? ''}:${i}`)}
      <ItemLine {item} {size} clash={clash[i]} onopen={() => onopen(d.date)} />
    {/each}
  </section>
{/snippet}

{#if byWeek}
  <div class="weeks">
    {#each weeks as w (w.name)}
      <div class="week">
        <p class="title"><b>{w.name}</b><span>{w.range}</span></p>
        {#each w.days as d (d.date)}{@render day(d)}{:else}<p class="none">Nothing planned.</p>{/each}
      </div>
    {/each}
  </div>
{:else}
  <div class="flow">
    {#each days as d (d.date)}{@render day(d)}{:else}<p class="none">Nothing planned in the next weeks.</p>{/each}
  </div>
{/if}

<style>
  .flow { columns: 2; column-gap: 24px; }
  .day { break-inside: avoid; margin-bottom: 12px; }
  .band { display: flex; align-items: center; gap: 8px; width: 100%; height: 32px; margin-bottom: 4px; padding: 0 12px 0 4px; border: none; border-radius: 8px; background: var(--surface-muted); cursor: pointer; font: 500 var(--type-label) var(--font-text); color: var(--ink-placeholder); }
  .band.today { background: var(--accent-sky-soft); }
  .band b { font: 800 14px var(--font-text); color: var(--ink-primary); }
  .band.today b { color: var(--accent-sky-deep); }
  .band span { margin-left: auto; font-weight: 600; }
  .weeks { display: grid; grid-template-columns: repeat(3, 1fr); gap: 26px; height: 100%; }
  .week { min-width: 0; overflow: auto; mask-image: var(--scroll-fade); padding-bottom: 20px; padding-right: 4px; scrollbar-width: thin; }
  .week + .week { border-left: 1px solid var(--line-soft); padding-left: 24px; }
  .title { display: flex; align-items: baseline; gap: 12px; margin: 0 0 14px; }
  .title b { font: 500 20px var(--font-title); }
  .title span { font: 500 var(--type-label) var(--font-text); color: var(--ink-secondary); }
  .none { margin: 6px; font: 500 14px var(--font-text); color: var(--ink-placeholder); }
</style>
