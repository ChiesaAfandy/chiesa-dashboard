<script lang="ts">
  // Calendar · Full page · Agenda (Figma 126): the next weeks in three columns
  // (This week · Next week · In 2 weeks), lines at full size; the picked day
  // and the widget on the right.
  import type { PageProps } from '../../../core/modules';
  import { addDays } from '../../../core/rules/time';
  import AgendaDays from '../AgendaDays.svelte';
  import { daysBetween, mondayOf, type DayInfo } from '../items';
  import FullHead from './FullHead.svelte';
  import SideDay from './SideDay.svelte';

  let { ctx, date: shown }: PageProps = $props();

  const from = $derived(ctx.today);
  const to = $derived(addDays(mondayOf(ctx.today), 27));
  let all = $state<DayInfo[]>([]);
  $effect(() => {
    void ctx.version;
    void daysBetween(ctx, from, to).then((found) => (all = Object.values(found)));
  });
  const busy = $derived(all.filter((d) => d.items.length));
  let picked = $state<string | undefined>();
  const day = $derived(picked ?? (shown && shown >= ctx.today ? shown : ctx.today));
  const pick = (d: string) => (d === day && ctx.has('journal', 'day') ? ctx.open('journal', 'day', d) : (picked = d));
</script>

<FullHead {ctx} title="Agenda" faint="from today" active="agenda" date={day}
  sub="The next weeks · {busy.reduce((n, d) => n + d.items.length, 0)} planned · days with nothing are skipped" />

<section class="card" data-hit>
  <AgendaDays {ctx} days={busy} byWeek size={15} onopen={pick} />
</section>
<p class="hint">Read-only · click a day to see it on the right, click again to open it{ctx.has('journal', 'day') ? ' in the Journal' : ''}</p>

<SideDay {ctx} {day} />

<style>
  .card { position: absolute; left: 72px; top: 212px; width: 1240px; height: 800px; box-sizing: border-box; padding: 24px 24px 40px; background: rgb(255 255 255 / 0.96); border: 1px solid var(--line-default); border-radius: var(--radius-glass); box-shadow: var(--shadow-panel); overflow: hidden; }
  .hint { position: absolute; left: 72px; top: 984px; width: 1216px; margin: 0; text-align: right; font: 500 12px var(--font-text); color: var(--ink-placeholder); }
</style>
