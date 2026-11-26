<script lang="ts">
  // One picker for "when" (report 26 Nov: the separate hour grid and day diamonds were unclear):
  // the day on the left (quick picks, then the month), the time on the right (a list, opening on
  // the time coming up). A day click marks it; a time click takes both and closes; Done takes just
  // the day. The line under them says what you'll get.
  import Icon from '../ui/Icon.svelte';
  import Popover from './Popover.svelte';
  import { showTime, timeFormat } from '../core/rules/showtime.svelte';
  import { addDays, dateOf, isoDate, monthName, nextMonth, shortDate } from '../core/rules/time';

  let {
    today,
    day: startDay,
    time: startTime = '',
    dates = true,
    times = true,
    onpick,
    onclose,
  }: {
    today: string;
    /** The day already picked (or the page's day). */
    day?: string;
    time?: string;
    dates?: boolean;
    times?: boolean;
    onpick: (when: { day?: string; time: string }) => void;
    onclose: () => void;
  } = $props();

  // svelte-ignore state_referenced_locally
  let day = $state(startDay);
  // svelte-ignore state_referenced_locally
  let time = $state(startTime);
  // svelte-ignore state_referenced_locally
  let month = $state((startDay ?? today).slice(0, 7));

  const WEEK = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
  /** The month as weeks from Monday; days outside it are blank. */
  const grid = $derived.by(() => {
    const first = dateOf(`${month}-01`);
    const lead = (first.getDay() + 6) % 7;
    const count = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
    return [...Array(lead).fill(null), ...Array.from({ length: count }, (_, i) => `${month}-${String(i + 1).padStart(2, '0')}`)];
  });
  const prevMonth = () => {
    const d = dateOf(`${month}-01`);
    month = isoDate(new Date(d.getFullYear(), d.getMonth() - 1, 1, 12)).slice(0, 7);
  };

  const weekday = (offset: number) => {
    const d = dateOf(today);
    return addDays(today, ((offset - d.getDay() + 7) % 7) || 7);
  };
  const QUICK = $derived([
    { label: 'Today', day: today },
    { label: 'Tomorrow', day: addDays(today, 1) },
    { label: 'Next Monday', day: weekday(1) },
  ]);

  // Times: every 15 minutes; the list opens on the picked one, else the one coming up.
  const SLOTS = Array.from({ length: 96 }, (_, i) => `${String(Math.floor(i / 4)).padStart(2, '0')}.${String((i % 4) * 15).padStart(2, '0')}`);
  const soon = (() => {
    const d = new Date();
    const q = Math.ceil((d.getHours() * 60 + d.getMinutes()) / 15) % 96;
    return SLOTS[q];
  })();
  function startAt(list: HTMLElement) {
    const at = list.querySelector<HTMLElement>(time ? '.on' : '.soon');
    if (at) list.scrollTop = at.offsetTop - 8;
  }
  const label = (t: string) => (timeFormat.hour24 ? t : showTime(t));

  const summary = $derived([dates ? (day ? (day === today ? 'Today' : shortDate(day)) : 'No day') : '', times ? (time ? showTime(time) : 'no time') : ''].filter(Boolean).join(' · '));
  const pickTime = (t: string) => onpick({ day, time: t });
</script>

<Popover title="When" width={dates && times ? 470 : dates ? 290 : 200} {onclose}>
  <div class="when" class:both={dates && times}>
    {#if dates}
      <div class="dates">
        <div class="quick">
          {#each QUICK as q (q.label)}
            <button class:on={day === q.day} onclick={() => { day = q.day; month = q.day.slice(0, 7); }}>{q.label}</button>
          {/each}
        </div>
        <div class="head">
          <button class="nav" onclick={prevMonth} aria-label="Month before"><Icon name="caret-left" size={13} weight="bold" /></button>
          <b>{monthName(month, today)}</b>
          <button class="nav" onclick={() => (month = nextMonth(`${month}-01`))} aria-label="Month after"><Icon name="caret-right" size={13} weight="bold" /></button>
        </div>
        <div class="grid" role="grid" aria-label={monthName(month, today)}>
          {#each WEEK as w}<span class="wd">{w}</span>{/each}
          {#each grid as d, i (d ?? `b${i}`)}
            {#if d}
              <button class="d" class:today={d === today} class:on={d === day} class:past={d < today} onclick={() => (day = d)} aria-label={shortDate(d)} aria-pressed={d === day}>{Number(d.slice(8))}</button>
            {:else}<span></span>{/if}
          {/each}
        </div>
      </div>
    {/if}
    {#if times}
      <div class="times">
        <button class="none" class:on={!time} onclick={() => (time = '')}>No time</button>
        <div class="list" use:startAt>
          {#each SLOTS as t (t)}
            <button class:on={t === time} class:soon={t === soon} class:hour={t.endsWith('.00')} onclick={() => pickTime(t)}>{label(t)}</button>
          {/each}
        </div>
      </div>
    {/if}
  </div>
  <div class="foot">
    <span class="sum"><Icon name="calendar-dots" size={14} />{summary}</span>
    <button class="btn small quiet" onclick={() => onpick({ day: undefined, time: '' })}>Clear</button>
    <button class="btn small main" onclick={() => onpick({ day, time })}>Done</button>
  </div>
</Popover>

<style>
  .when { display: grid; gap: 14px; }
  .when.both { grid-template-columns: 1fr 132px; }
  .quick { display: flex; gap: 4px; margin-bottom: 10px; }
  .quick button { flex: 1; height: 28px; padding: 0 6px; border: 1px solid var(--line-default); border-radius: var(--radius-button); background: var(--bg-surface); cursor: pointer; font: 600 12px var(--font-text); color: var(--ink-primary); white-space: nowrap; }
  .quick button:hover { border-color: var(--accent-sky); }
  .quick button.on { border-color: var(--accent-sky); background: var(--accent-sky-soft); color: var(--accent-sky-deep); }
  .head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 4px; }
  .head b { font: 600 14px var(--font-text); color: var(--ink-primary); }
  .nav { display: grid; place-items: center; width: 28px; height: 28px; border: none; border-radius: var(--radius-button); background: none; cursor: pointer; color: var(--ink-secondary); }
  .nav:hover { background: var(--bg-canvas); color: var(--ink-primary); }
  .grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 2px; }
  .wd { height: 24px; display: grid; place-items: center; font: 700 12px var(--font-text); color: var(--ink-placeholder); }
  .d { height: 34px; border: 1px solid transparent; border-radius: 50%; background: none; cursor: pointer; font: 600 13px var(--font-text); color: var(--ink-primary); font-variant-numeric: tabular-nums; }
  .d:hover { background: var(--bg-canvas); }
  .d.past { color: var(--ink-secondary); }
  .d.today { border-color: var(--accent-sky); color: var(--accent-sky-deep); }
  .d.on { background: var(--accent-sky); border-color: var(--accent-sky); color: var(--ink-on-fill); }
  .times { display: flex; flex-direction: column; min-height: 0; border-left: 1px solid var(--line-default); padding-left: 12px; }
  .none { height: 30px; margin-bottom: 6px; border: 1px dashed var(--line-default); border-radius: var(--radius-button); background: none; cursor: pointer; font: 600 12px var(--font-text); color: var(--ink-secondary); }
  .none.on { border-style: solid; border-color: var(--accent-sky); color: var(--accent-sky-deep); }
  .list { position: relative; display: grid; gap: 1px; max-height: 262px; overflow-y: auto; padding-right: 4px; }
  .when:not(.both) .list { max-height: 300px; }
  .list button { height: 30px; padding: 0 10px; border: 1px solid transparent; border-radius: var(--radius-button); background: none; cursor: pointer; text-align: left; font: 500 13px var(--font-text); color: var(--ink-secondary); font-variant-numeric: tabular-nums; }
  .list button.hour { color: var(--ink-primary); font-weight: 700; }
  .list button:hover { background: var(--accent-sky-soft); color: var(--accent-sky-deep); }
  .list button.soon { border-color: var(--accent-sky); }
  .list button.on { background: var(--accent-sky); color: var(--ink-on-fill); }
  .foot { display: flex; align-items: center; gap: 6px; margin-top: 12px; padding-top: 10px; border-top: 1px solid var(--line-default); }
  .sum { flex: 1; display: inline-flex; align-items: center; gap: 6px; font: 600 13px var(--font-text); color: var(--ink-primary); }
  .sum :global(svg) { color: var(--accent-sky-deep); }
</style>
