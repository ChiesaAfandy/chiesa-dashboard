<script lang="ts">
  // Calendar · Week panel (Figma 122/123): seven columns by default; "Show
  // hours ›" switches to the hour grid in the same panel.
  import type { PageProps } from '../../core/modules';
  import { addDays } from '../../core/rules/time';
  import CalendarFrame from './CalendarFrame.svelte';
  import WeekColumns from './WeekColumns.svelte';
  import WeekHours from './WeekHours.svelte';
  import { daysBetween, mondayOf, weekTitle, type DayInfo } from './items';

  let { ctx, date: shown }: PageProps = $props();

  const date = $derived(shown ?? ctx.today);
  const monday = $derived(mondayOf(date));
  const dates = $derived(Array.from({ length: 7 }, (_, i) => addDays(monday, i)));
  let hours = $state(false);
  let days = $state<Record<string, DayInfo>>({});
  $effect(() => {
    void ctx.version;
    void daysBetween(ctx, dates[0], dates[6]).then((found) => (days = found));
  });

  const go = (d: string) => ctx.open('calendar', 'week', d);
  const nav = $derived({ back: () => go(addDays(monday, -7)), today: () => ctx.open('calendar', 'week'), next: () => go(addDays(monday, 7)), atToday: dates.includes(ctx.today) });
  const open = (d: string) => (ctx.has('journal', 'day') ? ctx.open('journal', 'day', d) : ctx.openFull('week', d, undefined, 'calendar'));
</script>

<CalendarFrame {ctx} view="week" title={weekTitle(dates[0], dates[6])} {date} {nav}>
  <div class="wrap">
    <div class="body">
      {#if hours}<WeekHours {ctx} {dates} {days} hour={33} onopen={open} />{:else}<WeekColumns {ctx} {dates} {days} onopen={open} />{/if}
    </div>
    <p class="foot">
      <span>{hours ? 'Click a day to open it · blocks take their tag’s colour' : 'Click a day to open it · ✓ = day closed'}</span>
      <button class="switch" onclick={() => (hours = !hours)}>{hours ? '‹ Back to the list' : 'Show hours ›'}</button>
    </p>
  </div>
</CalendarFrame>

<style>
  .wrap { display: flex; flex-direction: column; height: 100%; padding: 8px 0 14px; }
  .body { flex: 1; min-height: 0; }
  .foot { display: flex; align-items: center; justify-content: space-between; margin: 12px 0 0; font: 500 12px var(--font-text); color: var(--ink-placeholder); }
  .switch { height: 28px; padding: 0 14px; border: 1px solid rgb(51 185 238 / 0.6); border-radius: 14px; background: var(--accent-sky-soft); cursor: pointer; font: 700 12px var(--font-text); color: var(--accent-sky-deep); }
</style>
