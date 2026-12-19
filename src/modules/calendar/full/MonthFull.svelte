<script lang="ts">
  import Icon from '../../../ui/Icon.svelte';
  // Calendar · Full page · Month (Figma 120): its own layout, no Book. The
  // month table across most of the screen, the picked day big on the right
  // ("On this day" looks a year back), the whole height (1.9.0 E).
  import type { PageProps } from '../../../core/modules';
    import MonthTable from '../MonthTable.svelte';
  import SideDay from './SideDay.svelte';
  import { daysBetween, lastOfMonth, monthCells, type DayInfo, mine, doneByDay } from '../items';
  import FullHead from './FullHead.svelte';
  import { writeDate } from '../../../core/dates';

  let { ctx, date: shown }: PageProps = $props();
  const monthName = $derived(writeDate(new Date(`${(shown ?? ctx.today).slice(0, 7)}-01T12:00:00`), 'month'));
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
    void doneByDay(ctx, month).then((found) => (done = found));
  });
  let done = $state<Record<string, number>>({});
  const planned = $derived(Object.values(days).filter((d) => d.date.startsWith(month)).reduce((n, d) => n + mine(d.items).length, 0));
  const closedSoFar = $derived(Object.values(days).filter((d) => d.date.startsWith(month) && d.closed).length);
  const daysSoFar = $derived(month === ctx.today.slice(0, 7) ? Number(ctx.today.slice(8)) - 1 : Number(lastOfMonth(month).slice(8)));


  const journal = $derived(!!ctx.role('day-page'));
  function pick(d: string) {
    if (d.slice(0, 7) !== month) return ctx.openFull('month', d, undefined, 'calendar');
    if (d === day && journal) ctx.openDay(d);
    else picked = d;
  }
</script>

<FullHead {ctx} title={monthName} faint={month.slice(0, 4)} sub="{planned} planned this month{closedSoFar ? ` · ${closedSoFar} of ${daysSoFar} days closed so far` : ''}" active="month" date={month === ctx.today.slice(0, 7) ? ctx.today : `${month}-01`}
  nav={{ back: () => goMonth(-1), today: () => ctx.openFull('month', ctx.today, undefined, 'calendar'), next: () => goMonth(1), atToday: month === ctx.today.slice(0, 7) }} />

<section class="table-card" data-hit>
  <MonthTable {month} today={ctx.today} {days} {done} picked={day} height={736} onpick={pick} />
  <p class="legend">
    <span class="ev"></span>event <span class="task"></span>to do <span class="ok"><Icon name="check" size={11} weight="bold" /></span>day closed
  </p>
</section>

<SideDay {ctx} {day} />

<style>
  .table-card { position: absolute; left: 72px; top: 212px; width: 1240px; height: 800px; box-sizing: border-box; padding: 20px 20px 0; background: var(--surface-glass); border: 1px solid var(--line-default); border-radius: var(--radius-glass); box-shadow: var(--shadow-panel); }
  .legend { display: flex; align-items: center; gap: 8px; margin: 14px 2px 0; font: 600 var(--type-label) var(--font-text); color: var(--ink-secondary); }
  .ev { width: 8px; height: 8px; border: 1.6px solid var(--ink-primary); border-radius: 50%; }
  .task { width: 7px; height: 7px; margin-left: 10px; transform: rotate(45deg); border: 1.3px solid var(--ink-secondary); border-radius: 1px; }
  .ok { display: grid; place-items: center; width: 15px; height: 15px; margin-left: 10px; border-radius: 50%; background: var(--ritual-purple); font: 900 var(--type-label) var(--font-text); color: var(--ink-on-fill); }

</style>
