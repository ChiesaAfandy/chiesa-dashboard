<script lang="ts">
  // Calendar · Full page · Week (Figma 125): the hour grid across the screen,
  // the picked day and the widget on the right.
  import type { PageProps } from '../../../core/modules';
  import { addDays } from '../../../core/rules/time';
  import WeekHours from '../WeekHours.svelte';
  import { daysBetween, mondayOf, weekTitle, type DayInfo } from '../items';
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
  const planned = $derived(Object.values(days).reduce((n, d) => n + d.items.length, 0));
  const closed = $derived(Object.values(days).filter((d) => d.closed).length);
  const weekNo = $derived.by(() => {
    const d = new Date(`${monday}T12:00:00`);
    d.setDate(d.getDate() + 3);
    const first = new Date(d.getFullYear(), 0, 4, 12);
    return 1 + Math.round(((d.getTime() - first.getTime()) / 86_400_000 - 3 + ((first.getDay() + 6) % 7)) / 7);
  });
  const go = (d: string) => ctx.openFull('week', d, undefined, 'calendar');
  const pick = (d: string) => (d === day && ctx.has('journal', 'day') ? ctx.open('journal', 'day', d) : (picked = d));
</script>

<FullHead {ctx} title={weekTitle(dates[0], dates[6])} faint={dates[6].slice(0, 4)} active="week" {date}
  sub="Week {weekNo} · {planned} planned{closed ? ` · ${closed} ${closed === 1 ? 'day' : 'days'} closed` : ''}"
  nav={{ back: () => go(addDays(monday, -7)), today: () => go(ctx.today), next: () => go(addDays(monday, 7)), atToday: dates.includes(ctx.today) }} />

<section class="card" data-hit>
  <WeekHours {ctx} {dates} {days} hour={41} onopen={pick} />
  <p class="hint">Read-only · click a day to see it on the right, click again to open it{ctx.has('journal', 'day') ? ' in the Journal' : ''} · blocks take their tag’s colour</p>
</section>

<SideDay {ctx} {day} />

<style>
  .card { position: absolute; left: 72px; top: 212px; width: 1240px; height: 800px; box-sizing: border-box; padding: 20px 20px 0; background: rgb(255 255 255 / 0.96); border: 1px solid var(--line-default); border-radius: var(--radius-glass); box-shadow: var(--shadow-panel); overflow: hidden; }
  .hint { margin: 10px 2px 0; text-align: right; font: 500 12px var(--font-text); color: var(--ink-placeholder); }
</style>
