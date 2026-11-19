<script lang="ts">
  // Calendar · Agenda panel (Figma 124): what is coming from today, two
  // columns of days. Empty days are skipped and named at the bottom.
  import type { PageProps } from '../../core/modules';
  import { addDays, shortDate } from '../../core/rules/time';
  import AgendaDays from './AgendaDays.svelte';
  import CalendarFrame from './CalendarFrame.svelte';
  import { daysBetween, type DayInfo } from './items';

  let { ctx, date: shown }: PageProps = $props();

  const from = $derived(shown && shown > ctx.today ? shown : ctx.today);
  const to = $derived(addDays(from, 13));
  let all = $state<DayInfo[]>([]);
  $effect(() => {
    void ctx.version;
    void daysBetween(ctx, from, to).then((found) => (all = Object.values(found)));
  });
  const busy = $derived(all.filter((d) => d.items.length));
  const free = $derived(all.filter((d) => !d.items.length).slice(0, 3).map((d) => shortDate(d.date).replace(/ \w+$/, '')));
  const open = (d: string) => (ctx.has('journal', 'day') ? ctx.open('journal', 'day', d) : ctx.openFull('agenda', d, undefined, 'calendar'));
</script>

<CalendarFrame {ctx} view="agenda" title={from === ctx.today ? 'Agenda · from today' : `Agenda · from ${shortDate(from).replace(/ \w+$/, '')}`} date={from}
  nav={{ back: () => ctx.open('calendar', 'agenda', addDays(from, -7)), today: () => ctx.open('calendar', 'agenda'), next: () => ctx.open('calendar', 'agenda', addDays(from, 7)), atToday: from === ctx.today }}>
  <div class="wrap">
    <div class="scroll"><AgendaDays {ctx} days={busy} onopen={open} /></div>
    <p class="foot"><span>{free.length ? `Days with nothing are skipped · ${free.join(', ')} free` : 'Every day has something'}</span><b>Next 14 days</b></p>
  </div>
</CalendarFrame>

<style>
  .wrap { display: flex; flex-direction: column; height: 100%; padding: 12px 0 14px; }
  .scroll { flex: 1; min-height: 0; overflow: auto; scrollbar-width: thin; }
  .foot { display: flex; justify-content: space-between; margin: 10px 0 0; font: 500 12px var(--font-text); color: var(--ink-placeholder); }
  .foot b { font: 700 12px var(--font-text); color: var(--accent-sky-deep); }
</style>
