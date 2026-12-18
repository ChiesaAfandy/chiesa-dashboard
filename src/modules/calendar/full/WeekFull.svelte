<script lang="ts">
  // Calendar · Full page · Week (Figma 125): the hour grid across the screen,
  // the picked day on the right, its column wide in the grid (1.9.0 F).
  import type { PageProps } from '../../../core/modules';
  import { addDays, weekdayIndex } from '../../../core/dates';
  import WeekHours from '../WeekHours.svelte';
  import { daysBetween, mondayOf, weekTitle, type DayInfo, mine } from '../items';
  import FullHead from './FullHead.svelte';
  import SideDay from './SideDay.svelte';

  let { ctx, date: shown }: PageProps = $props();

  const date = $derived(shown ?? ctx.today);
  const monday = $derived(mondayOf(date));
  const dates = $derived(Array.from({ length: 7 }, (_, i) => addDays(monday, i)));
  let picked = $state<string | undefined>();
  const day = $derived(picked && dates.includes(picked) ? picked : dates.includes(ctx.today) ? ctx.today : date);
  let days = $state<Record<string, DayInfo>>({});
  $effect(() => {
    void ctx.version;
    void daysBetween(ctx, dates[0], dates[6]).then((found) => (days = found));
  });
  const planned = $derived(Object.values(days).reduce((n, d) => n + mine(d.items).length, 0));
  const closed = $derived(Object.values(days).filter((d) => d.closed).length);
  const weekNo = $derived.by(() => {
    const d = new Date(`${monday}T12:00:00`);
    d.setDate(d.getDate() + 3);
    const first = new Date(d.getFullYear(), 0, 4, 12);
    return 1 + Math.round(((d.getTime() - first.getTime()) / 86_400_000 - 3 + (weekdayIndex(first))) / 7);
  });
  const go = (d: string) => ctx.openFull('week', d, undefined, 'calendar');
  const pick = (d: string) => (d === day && !!ctx.role('day-page') ? ctx.openDay(d) : (picked = d));
</script>

<FullHead {ctx} title={weekTitle(dates[0], dates[6])} faint={dates[6].slice(0, 4)} active="week" {date}
  sub="Week {weekNo} · {planned} planned{closed ? ` · ${closed} ${closed === 1 ? 'day' : 'days'} closed` : ''}"
  nav={{ back: () => go(addDays(monday, -7)), today: () => go(ctx.today), next: () => go(addDays(monday, 7)), atToday: dates.includes(ctx.today) }} />

<section class="card" data-hit>
  <WeekHours {ctx} {dates} {days} hour={41} wide={day} onopen={pick} />
</section>

<SideDay {ctx} {day} />

<style>
  .card { position: absolute; left: 72px; top: 212px; width: 1240px; height: 800px; box-sizing: border-box; padding: 20px 20px 0; background: var(--surface-glass); border: 1px solid var(--line-default); border-radius: var(--radius-glass); box-shadow: var(--shadow-panel); overflow: hidden; }
</style>
