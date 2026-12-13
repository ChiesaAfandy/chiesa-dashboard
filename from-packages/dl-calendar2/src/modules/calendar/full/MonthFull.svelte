<script lang="ts">
  // Calendar · Full page · Month (Figma 120): its own layout, no Book. The
  // month table across most of the screen, the picked day big on the right
  // ("On this day" looks a year back), the widget under it.
  import type { PageProps } from '../../../core/modules';
  import { dateOf, longDate } from '../../../core/rules/time';
  import ItemLine from '../ItemLine.svelte';
  import MonthTable from '../MonthTable.svelte';
  import WeekWidget from '../home/WeekWidget.svelte';
  import { daysBetween, itemsBetween, lastOfMonth, monthCells, type CalendarItem, type DayInfo } from '../items';
  import FullHead from './FullHead.svelte';

  let { ctx, date: shown }: PageProps = $props();

  const date = $derived(shown ?? ctx.today);
  const month = $derived(date.slice(0, 7));
  let picked = $state<string | undefined>();
  // Opened on a month (its 1st): today when it is this month.
  const day = $derived(picked ?? (date === `${month}-01` && month === ctx.today.slice(0, 7) ? ctx.today : date));

  let days = $state<Record<string, DayInfo>>({});
  $effect(() => {
    void ctx.version;
    const cells = monthCells(month);
    void daysBetween(ctx, cells[0], cells[41]).then((found) => (days = found));
  });
  const items = $derived(days[day]?.items ?? []);
  const planned = $derived(Object.values(days).filter((d) => d.date.startsWith(month)).reduce((n, d) => n + d.items.length, 0));
  const closedSoFar = $derived(Object.values(days).filter((d) => d.date.startsWith(month) && d.closed).length);
  const daysSoFar = $derived(month === ctx.today.slice(0, 7) ? Number(ctx.today.slice(8)) - 1 : Number(lastOfMonth(month).slice(8)));

  // A year back on the picked day.
  let yearAgo = $state<CalendarItem[]>([]);
  $effect(() => {
    const back = `${Number(day.slice(0, 4)) - 1}${day.slice(4)}`;
    void itemsBetween(ctx, back, back).then((found) => (yearAgo = found));
  });

  const journal = $derived(ctx.has('journal', 'day'));
  function pick(d: string) {
    if (d.slice(0, 7) !== month) return ctx.openFull('month', d, undefined, 'calendar');
    if (d === day && journal) ctx.open('journal', 'day', d);
    else picked = d;
  }
  const weekday = $derived(dateOf(day).toLocaleDateString('en-GB', { weekday: 'long' }));
</script>

<FullHead {ctx} {month} active="month" sub="{planned} planned this month{closedSoFar ? ` · ${closedSoFar} of ${daysSoFar} days closed so far` : ''}" />

<section class="table-card" data-hit>
  <MonthTable {month} today={ctx.today} {days} picked={day} rowHeight={118} lines={3} onpick={pick} />
  <p class="legend">
    <span class="ev"></span>event <span class="task"></span>to do <span class="ok">✓</span>day closed
    <span class="hint">Read-only · click a day to see it on the right, click again to open it{journal ? ' in the Journal' : ''}</span>
  </p>
</section>

<section class="picked" data-hit>
  <div class="big">
    <span class="num">{Number(day.slice(8))}</span>
    <div>
      <p class="wd">{weekday}</p>
      <p class="sub">{longDate(day).replace(/^\w+ \d+ /, '')}{day === ctx.today ? ' · today' : ''}</p>
      <p class="chips">
        <span class="chip">{items.filter((i) => !i.ritual).length} planned</span>
        {#if items.some((i) => i.ritual)}<span class="chip ritual">{items.filter((i) => i.ritual).length} ritual</span>{/if}
        {#if days[day]?.closed}<span class="chip ritual">✓ closed</span>{/if}
      </p>
    </div>
  </div>
  <div class="lines">
    {#each items as item (item.title + (item.time ?? ''))}
      <ItemLine {item} size={15} onopen={() => pick(day)} />
    {:else}
      <p class="free">Nothing planned. A free day.</p>
    {/each}
  </div>
  {#if yearAgo.length}
    <div class="ago">
      <p class="label">On this day, a year ago</p>
      {#each yearAgo.slice(0, 2) as item}<p class="line">{item.time ? `${item.time} ` : ''}{item.title}</p>{/each}
    </div>
  {/if}
  {#if journal}<button class="open" onclick={() => ctx.open('journal', 'day', day)}>Open {weekday.slice(0, 3)} {Number(day.slice(8))} in the Journal ›</button>{/if}
</section>

<div class="widget"><WeekWidget {ctx} /></div>

<style>
  .table-card { position: absolute; left: 72px; top: 212px; width: 1240px; height: 800px; box-sizing: border-box; padding: 20px 20px 0; background: rgb(255 255 255 / 0.96); border: 1px solid var(--line-default); border-radius: var(--radius-glass); box-shadow: var(--shadow-panel); }
  .legend { display: flex; align-items: center; gap: 8px; margin: 14px 2px 0; font: 600 12px var(--font-text); color: var(--ink-secondary); }
  .ev { width: 8px; height: 8px; border: 1.6px solid var(--ink-primary); border-radius: 50%; }
  .task { width: 7px; height: 7px; margin-left: 10px; transform: rotate(45deg); border: 1.3px solid var(--ink-secondary); border-radius: 1px; }
  .ok { display: grid; place-items: center; width: 15px; height: 15px; margin-left: 10px; border-radius: 50%; background: var(--ritual-purple); font: 900 9px var(--font-text); color: var(--ink-on-fill); }
  .hint { margin-left: auto; color: var(--ink-placeholder); font-weight: 500; }

  .picked { position: absolute; left: 1336px; top: 212px; width: 512px; height: 520px; box-sizing: border-box; display: flex; flex-direction: column; padding: 22px 28px 24px; background: rgb(255 255 255 / 0.96); border: 1px solid var(--line-default); border-radius: var(--radius-glass); box-shadow: var(--shadow-panel); }
  .big { display: flex; gap: 20px; align-items: center; padding-bottom: 16px; border-bottom: 1px solid var(--line-soft); }
  .num { font: 200 104px/0.95 var(--font-title); color: var(--ink-primary); min-width: 110px; }
  .wd { margin: 0; font: 400 30px/1.1 var(--font-title); }
  .sub { margin: 4px 0 8px; font: 500 14px var(--font-text); color: var(--ink-secondary); }
  .chips { display: flex; gap: 6px; margin: 0; }
  .chip { padding: 2px 12px; border-radius: 11px; background: var(--accent-sky-soft); font: 700 12px var(--font-text); color: var(--accent-sky-deep); }
  .chip.ritual { background: var(--ritual-soft); color: var(--ritual-deep); }
  .lines { flex: 1; min-height: 0; overflow: auto; display: grid; align-content: start; gap: 4px; padding-top: 12px; }
  .free { margin: 6px; font: 500 15px var(--font-text); color: var(--ink-placeholder); }
  .ago { padding: 10px 0; border-top: 1px solid var(--line-soft); }
  .label { margin: 0 0 4px; font: 800 12px var(--font-text); color: var(--ink-secondary); }
  .line { margin: 0; font: 500 13px var(--font-text); color: var(--ink-primary); }
  .open { height: 44px; border: none; border-radius: 12px; background: var(--accent-sky); cursor: pointer; font: 800 14px var(--font-text); color: var(--ink-on-fill); }
  .widget { position: absolute; left: 1336px; top: 756px; width: 512px; }
</style>
