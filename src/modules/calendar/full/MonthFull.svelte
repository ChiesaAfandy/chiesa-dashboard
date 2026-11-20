<script lang="ts">
  import Icon from '../../../ui/Icon.svelte';
  // Calendar · Full page · Month (Figma 120): its own layout, no Book. The
  // month table across most of the screen, the picked day big on the right
  // ("On this day" looks a year back), the widget under it.
  import type { PageProps } from '../../../core/modules';
    import MonthTable from '../MonthTable.svelte';
  import SideDay from './SideDay.svelte';
  import { daysBetween, lastOfMonth, monthCells, type DayInfo } from '../items';
  import FullHead from './FullHead.svelte';

  let { ctx, date: shown }: PageProps = $props();
  const monthName = $derived(new Date(`${(shown ?? ctx.today).slice(0, 7)}-01T12:00:00`).toLocaleDateString('en-GB', { month: 'long' }));
  function goMonth(by: number) {
    const d = new Date(`${(shown ?? ctx.today).slice(0, 7)}-01T12:00:00`);
    d.setMonth(d.getMonth() + by);
    ctx.openFull('month', `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`, undefined, 'calendar');
  }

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
  const planned = $derived(Object.values(days).filter((d) => d.date.startsWith(month)).reduce((n, d) => n + d.items.length, 0));
  const closedSoFar = $derived(Object.values(days).filter((d) => d.date.startsWith(month) && d.closed).length);
  const daysSoFar = $derived(month === ctx.today.slice(0, 7) ? Number(ctx.today.slice(8)) - 1 : Number(lastOfMonth(month).slice(8)));


  const journal = $derived(ctx.has('journal', 'day'));
  function pick(d: string) {
    if (d.slice(0, 7) !== month) return ctx.openFull('month', d, undefined, 'calendar');
    if (d === day && journal) ctx.open('journal', 'day', d);
    else picked = d;
  }
</script>

<FullHead {ctx} title={monthName} faint={month.slice(0, 4)} sub="{planned} planned this month{closedSoFar ? ` · ${closedSoFar} of ${daysSoFar} days closed so far` : ''}" active="month" date={month === ctx.today.slice(0, 7) ? ctx.today : `${month}-01`}
  nav={{ back: () => goMonth(-1), today: () => ctx.openFull('month', ctx.today, undefined, 'calendar'), next: () => goMonth(1), atToday: month === ctx.today.slice(0, 7) }} />

<section class="table-card" data-hit>
  <MonthTable {month} today={ctx.today} {days} picked={day} rowHeight={118} lines={3} onpick={pick} />
  <p class="legend">
    <span class="ev"></span>event <span class="task"></span>to do <span class="ok"><Icon name="check" size={11} weight="bold" /></span>day closed
    <span class="hint">Read-only · click a day to see it on the right, click again to open it{journal ? ' in the Journal' : ''}</span>
  </p>
</section>

<SideDay {ctx} {day} />

<style>
  .table-card { position: absolute; left: 72px; top: 212px; width: 1240px; height: 800px; box-sizing: border-box; padding: 20px 20px 0; background: rgb(255 255 255 / 0.96); border: 1px solid var(--line-default); border-radius: var(--radius-glass); box-shadow: var(--shadow-panel); }
  .legend { display: flex; align-items: center; gap: 8px; margin: 14px 2px 0; font: 600 12px var(--font-text); color: var(--ink-secondary); }
  .ev { width: 8px; height: 8px; border: 1.6px solid var(--ink-primary); border-radius: 50%; }
  .task { width: 7px; height: 7px; margin-left: 10px; transform: rotate(45deg); border: 1.3px solid var(--ink-secondary); border-radius: 1px; }
  .ok { display: grid; place-items: center; width: 15px; height: 15px; margin-left: 10px; border-radius: 50%; background: var(--ritual-purple); font: 900 12px var(--font-text); color: var(--ink-on-fill); }
  .hint { margin-left: auto; color: var(--ink-placeholder); font-weight: 500; }

</style>
