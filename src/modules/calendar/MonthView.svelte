<script lang="ts">
  // Calendar · Month panel (Figma 119): the month table, and the picked day
  // in a strip below. Click a day to see it here, click it again to open it
  // in the Journal (or the full page when the Journal is off).
  import type { PageProps } from '../../core/modules';
  import { dateOf, isoDate, longDate, nextMonth } from '../../core/rules/time';
  import CalendarFrame from './CalendarFrame.svelte';
  import DateMark from './DateMark.svelte';
  import ItemLine from './ItemLine.svelte';
  import MonthTable from './MonthTable.svelte';
  import { daysBetween, monthCells, type DayInfo, mine, doneByDay } from './items';

  let { ctx, date: shown }: PageProps = $props();

  const date = $derived(shown ?? ctx.today);
  const month = $derived(date.slice(0, 7));
  const first = $derived(`${month}-01`);
  let picked = $state<string | undefined>();
  const day = $derived(picked ?? (shown && shown !== ctx.today ? shown : month === ctx.today.slice(0, 7) ? ctx.today : first));

  let days = $state<Record<string, DayInfo>>({});
  $effect(() => {
    void ctx.version;
    const cells = monthCells(month);
    void daysBetween(ctx, cells[0], cells[41]).then((found) => (days = found));
    void doneByDay(ctx, month).then((found) => (done = found));
  });
  let done = $state<Record<string, number>>({});
  const items = $derived(days[day]?.items ?? []);

  function pick(d: string) {
    if (d.slice(0, 7) !== month) return ctx.open('calendar', 'month', d);
    if (picked === d || (!picked && d === day)) {
      if (!!ctx.role('day-page')) ctx.openDay(d);
      else ctx.openFull('month', d, undefined, 'calendar');
    } else picked = d;
  }
  const go = (m: string) => ctx.open('calendar', 'month', `${m}-01`);
  const prev = $derived.by(() => {
    const d = dateOf(first);
    d.setMonth(d.getMonth() - 1);
    return isoDate(d).slice(0, 7);
  });
  const title = $derived(dateOf(first).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }));
</script>

<CalendarFrame {ctx} view="month" {title} {date}
  nav={{ back: () => go(prev), today: () => ctx.open('calendar', 'month'), next: () => go(nextMonth(first)), atToday: month === ctx.today.slice(0, 7) }}>
  <div class="wrap">
    <MonthTable {month} today={ctx.today} {days} {done} picked={day} rowHeight={56} compact onpick={pick} />
    <div class="strip">
      <DateMark num={Number(day.slice(8))} picked size={28} closed={days[day]?.closed} />
      <div class="what">
        <p class="head"><b>{longDate(day).replace(/ \d{4}$/, '')}</b><span>· {mine(items).length ? `${mine(items).length} planned` : 'nothing planned'}{day === ctx.today ? ' · today' : ''}</span>
          <button class="link" onclick={() => (!!ctx.role('day-page') ? ctx.openDay(day) : ctx.openFull('month', day, undefined, 'calendar'))}>Open {!!ctx.role('day-page') ? `in the ${ctx.role('day-page')?.name}` : 'full page'} ›</button>
        </p>
        <div class="items">
          {#each items as item, i (`${item.outside?.id ?? item.module}:${item.title}:${item.time ?? ''}:${i}`)}
            <ItemLine {item} size={16} onopen={() => pick(day)} />
          {/each}
        </div>
      </div>
    </div>
  </div>
</CalendarFrame>

<style>
  .wrap { display: flex; flex-direction: column; gap: 12px; height: 100%; min-height: 0; padding: 14px 0 16px; }
  /* Overview + day (1.9.0 J): the table is one line per cell, the day under it gets the rest and reads. */
  .strip { flex: 1; min-height: 0; display: flex; gap: 12px; padding-top: 10px; border-top: 1px solid var(--line-soft); }
  .what { flex: 1; min-width: 0; display: flex; flex-direction: column; min-height: 0; }
  .head { display: flex; align-items: baseline; gap: 8px; margin: 2px 0 4px; font: 500 var(--type-label) var(--font-text); color: var(--ink-secondary); }
  .head b { font: 500 18px var(--font-title); color: var(--ink-primary); }
  .link { margin-left: auto; border: none; background: none; cursor: pointer; font: 700 var(--type-label) var(--font-text); color: var(--accent-sky-deep); }
  .items { flex: 1; min-height: 0; overflow: auto; mask-image: var(--scroll-fade); padding-bottom: 20px; display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); column-gap: 24px; align-content: start; }
</style>
