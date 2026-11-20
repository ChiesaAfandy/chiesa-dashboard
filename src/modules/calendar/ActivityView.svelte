<script lang="ts">
  // Calendar · Activity panel: the month on the left (deeper sky = busier,
  // ✓ = closed), the picked day's log on the right. The whole month, with
  // filters and export, is the full page.
  import { actionDay, type Action } from '../../core/activity';
  import type { PageProps } from '../../core/modules';
  import { dateOf, isoDate, nextMonth } from '../../core/rules/time';
  import ActivityLog from './ActivityLog.svelte';
  import CalendarFrame from './CalendarFrame.svelte';
  import MonthGlance from './MonthGlance.svelte';
  import { lastOfMonth } from './items';

  let { ctx, date: shown }: PageProps = $props();

  const date = $derived(shown ?? ctx.today);
  const month = $derived(date.slice(0, 7));
  let picked = $state<string | undefined>();
  const day = $derived(picked ?? (date <= ctx.today ? date : ctx.today));
  let everything = $state(false);

  let actions = $state<Action[]>([]);
  let closed = $state<string[]>([]);
  $effect(() => {
    void ctx.version;
    void ctx.actions(month).then((found) => (actions = found));
    void (ctx.ask('closedDays')?.(`${month}-01`, lastOfMonth(month)) ?? Promise.resolve([])).then((found) => (closed = found));
  });
  const counts = $derived(actions.filter((a) => a.matters).reduce<Record<string, number>>((c, a) => {
    const d = actionDay(a, ctx.clock.dayStartsAt);
    c[d] = (c[d] ?? 0) + 1;
    return c;
  }, {}));

  const go = (m: string) => ctx.open('calendar', 'activity', `${m}-01`);
  const prev = $derived.by(() => {
    const d = dateOf(`${month}-01`);
    d.setMonth(d.getMonth() - 1);
    return isoDate(d).slice(0, 7);
  });
  const title = $derived(dateOf(`${month}-01`).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }));
</script>

<CalendarFrame {ctx} view="activity" {title} {date}
  nav={{ back: () => go(prev), today: () => ctx.open('calendar', 'activity'), next: () => go(nextMonth(`${month}-01`)), atToday: month === ctx.today.slice(0, 7) }}>
  <div class="split">
    <div class="left">
      <MonthGlance {month} today={ctx.today} {counts} {closed} picked={day} size={30} onpick={(d) => (picked = d)} />
      <p class="hint">Your log: everything you did in the app. Pick a day to read it.</p>
      <button class="full" onclick={() => ctx.openFull('activity', day, undefined, 'calendar')}>Whole month, filters and export ›</button>
    </div>
    <div class="right">
      <div class="switch">
        <button class:on={!everything} onclick={() => (everything = false)}>What matters</button>
        <button class:on={everything} onclick={() => (everything = true)}>Everything</button>
      </div>
      <div class="scroll">
        <ActivityLog {actions} dates={[day]} today={ctx.today} dayStartsAt={ctx.clock.dayStartsAt} {closed} {everything} compact
          onopen={(_, d) => (ctx.has('journal', 'day') ? ctx.open('journal', 'day', d) : undefined)} />
      </div>
    </div>
  </div>
</CalendarFrame>

<style>
  .split { display: grid; grid-template-columns: 280px 1fr; gap: 20px; height: 100%; padding: 16px 0; }
  .left { display: flex; flex-direction: column; gap: 10px; padding-right: 16px; border-right: 1px solid var(--line-soft); }
  .hint { margin: 4px 0 0; font: 500 13px var(--font-text); color: var(--ink-secondary); }
  .full { align-self: flex-start; border: none; background: none; padding: 0; cursor: pointer; font: 700 12px var(--font-text); color: var(--accent-sky-deep); }
  .right { display: flex; flex-direction: column; gap: 10px; min-width: 0; min-height: 0; }
  .switch { align-self: flex-start; display: flex; padding: 3px; border-radius: 17px; background: var(--accent-sky-soft); }
  .switch button { height: 28px; padding: 0 16px; border: none; border-radius: 14px; background: none; cursor: pointer; font: 700 12px var(--font-text); color: var(--accent-sky-deep); }
  .switch button.on { background: var(--fill-strong); color: var(--ink-on-fill); }
  .scroll { flex: 1; min-height: 0; overflow: auto; border: 1px solid var(--line-soft); border-radius: 12px; }
</style>
