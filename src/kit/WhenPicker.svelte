<script lang="ts">
  // One picker for "when" (report 26 Nov: the separate hour grid and day diamonds were unclear):
  // the day on the left (quick picks, then the month), the time on the right (a list, opening on
  // the time coming up). 1.2.0 (report 28 Nov: "I can't add a time range other than typing it"):
  // the time column has Starts and Ends; picking a start turns to Ends, so a range is two clicks.
  // A reminder row shows where reminders apply. Done takes it all; the line at the bottom says what you'll get.
  import Icon from '../ui/Icon.svelte';
  import Popover from './Popover.svelte';
  import { showTime, timeFormat } from '../core/rules/showtime.svelte';
  import { addDays, dateOf, isoDate, minutesOf, monthName, nextMonth, shortDate } from '../core/rules/time';

  let {
    today,
    day: startDay,
    time: startTime = '',
    end: startEnd = '',
    remind: startRemind = 0,
    dates = true,
    times = true,
    reminders = false,
    usual = false,
    onpick,
    onclose,
  }: {
    today: string;
    /** The day already picked (or the page's day). */
    day?: string;
    time?: string;
    /** The end of a range ("09.00"). */
    end?: string;
    /** Minutes before, 0 = none. */
    remind?: number;
    dates?: boolean;
    times?: boolean;
    /** Show "Remind me" (lines already written; the add line has no reminders). */
    reminders?: boolean;
    /** Offer "Usual" (the reminder from Settings, for events); its value is -1. */
    usual?: boolean;
    onpick: (when: { day?: string; time: string; end: string; remind: number }) => void;
    onclose: () => void;
  } = $props();

  // svelte-ignore state_referenced_locally
  let day = $state(startDay);
  // svelte-ignore state_referenced_locally
  let time = $state(startTime);
  // svelte-ignore state_referenced_locally
  let end = $state(startEnd);
  // svelte-ignore state_referenced_locally
  let remind = $state(startRemind);
  /** Which end of the range the list sets. */
  let side = $state<'start' | 'end'>('start');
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
  let list = $state<HTMLElement>();
  // The list opens on the picked time, else the one coming up; on Ends, an hour after the start.
  $effect(() => {
    void side;
    const at = list?.querySelector<HTMLElement>(side === 'end' ? (end ? '.on' : '.after') : time ? '.on' : '.soon');
    if (list && at) list.scrollTop = at.offsetTop - 8;
  });
  /** "+1 h 30" next to an end time. */
  const length = (t: string) => {
    const m = minutesOf(t) - minutesOf(time);
    return m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60}` : ''}` : `${m} min`;
  };
  const shown = $derived(side === 'end' && time ? SLOTS.filter((t) => t > time) : SLOTS);
  const label = (t: string) => (timeFormat.hour24 ? t : showTime(t));

  const summary = $derived(
    [
      dates ? (day ? (day === today ? 'Today' : shortDate(day)) : 'No day') : '',
      times ? (time ? (end ? `${showTime(time)}–${showTime(end)}` : showTime(time)) : 'no time') : '',
      reminders && time && remind > 0 ? `remind ${remind} min before` : reminders && time && remind === 0 && usual ? 'no reminder' : '',
    ].filter(Boolean).join(' · '),
  );
  function pickTime(t: string) {
    if (side === 'end') { end = t; return; }
    time = t;
    if (end && end <= t) end = '';
    side = 'end';
  }
  const REMINDS = $derived(usual ? [-1, 0, 5, 15, 30] : [0, 5, 15, 30]);
  const take = () => onpick({ day, time, end: time ? end : '', remind: time ? remind : usual ? -1 : 0 });
</script>

<Popover title="When" width={dates && times ? 500 : dates ? 290 : 230} {onclose}>
  <div class="when" class:both={dates && times}>
    {#if dates}
      <div class="dates">
        <div class="quick">
          {#each QUICK as q (q.label)}
            <button class:on={day === q.day} onclick={() => { day = q.day; month = q.day.slice(0, 7); }}>{q.label}</button>
          {/each}
        </div>
        <div class="head">
          <button class="nav" onclick={prevMonth} aria-label="Month before"><Icon name="caret-left" size={16} weight="bold" /></button>
          <b>{monthName(month, today)}</b>
          <button class="nav" onclick={() => (month = nextMonth(`${month}-01`))} aria-label="Month after"><Icon name="caret-right" size={16} weight="bold" /></button>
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
        <div class="sides" role="tablist" aria-label="Which time">
          <button role="tab" aria-selected={side === 'start'} class:on={side === 'start'} onclick={() => (side = 'start')}>Starts<b>{time ? label(time) : '–'}</b></button>
          <button role="tab" aria-selected={side === 'end'} class:on={side === 'end'} disabled={!time} onclick={() => (side = 'end')}>Ends<b>{end ? label(end) : '–'}</b></button>
        </div>
        {#if side === 'start'}
          <button class="none" class:on={!time} onclick={() => { time = ''; end = ''; }}>No time</button>
        {:else}
          <button class="none" class:on={!end} onclick={() => (end = '')}>No end</button>
        {/if}
        <div class="list" bind:this={list}>
          {#each shown as t, i (t)}
            {#if side === 'end'}
              <button class:on={t === end} class:after={i === 3} class:hour={t.endsWith('.00')} onclick={() => pickTime(t)}>{label(t)}<small>{length(t)}</small></button>
            {:else}
              <button class:on={t === time} class:soon={t === soon} class:hour={t.endsWith('.00')} onclick={() => pickTime(t)}>{label(t)}</button>
            {/if}
          {/each}
        </div>
      </div>
    {/if}
  </div>
  {#if reminders && times}
    <div class="remind">
      <span>Remind me</span>
      {#each REMINDS as m (m)}
        <button class:on={remind === m} disabled={!time} onclick={() => (remind = m)}>{m > 0 ? `${m} min before` : m === 0 ? 'Off' : 'Usual'}</button>
      {/each}
    </div>
  {/if}
  <div class="foot">
    <span class="sum"><Icon name="calendar-dots" size={16} />{summary}</span>
    <button class="btn small quiet" onclick={() => onpick({ day: undefined, time: '', end: '', remind: 0 })}>Clear</button>
    <button class="btn small main" onclick={take}>Done</button>
  </div>
</Popover>

<style>
  .when { display: grid; gap: 14px; }
  .when.both { grid-template-columns: 1fr 160px; }
  .quick { display: flex; gap: 4px; margin-bottom: 10px; }
  .quick button { flex: 1; height: 32px; padding: 0 6px; border: 1px solid var(--line-default); border-radius: var(--radius-button); background: var(--bg-surface); cursor: pointer; font: 600 12px var(--font-text); color: var(--ink-primary); white-space: nowrap; }
  .quick button:hover { border-color: var(--accent-sky); }
  .quick button.on { border-color: var(--accent-sky); background: var(--accent-sky-soft); color: var(--accent-sky-deep); }
  .head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 4px; }
  .head b { font: 600 14px var(--font-text); color: var(--ink-primary); }
  .nav { display: grid; place-items: center; width: 32px; height: 32px; border: none; border-radius: var(--radius-button); background: none; cursor: pointer; color: var(--ink-secondary); }
  .nav:hover { background: var(--bg-canvas); color: var(--ink-primary); }
  .grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 2px; }
  .wd { height: 24px; display: grid; place-items: center; font: 700 12px var(--font-text); color: var(--ink-placeholder); }
  .d { height: 34px; border: 1px solid transparent; border-radius: 50%; background: none; cursor: pointer; font: 600 13px var(--font-text); color: var(--ink-primary); font-variant-numeric: tabular-nums; }
  .d:hover { background: var(--bg-canvas); }
  .d.past { color: var(--ink-secondary); }
  .d.today { border-color: var(--accent-sky); color: var(--accent-sky-deep); }
  .d.on { background: var(--accent-sky); border-color: var(--accent-sky); color: var(--ink-on-fill); }
  .times { display: flex; flex-direction: column; min-height: 0; border-left: 1px solid var(--line-default); padding-left: 12px; }
  .none { height: 32px; margin-bottom: 6px; border: 1px dashed var(--line-default); border-radius: var(--radius-button); background: none; cursor: pointer; font: 600 12px var(--font-text); color: var(--ink-secondary); }
  .none.on { border-style: solid; border-color: var(--accent-sky); color: var(--accent-sky-deep); }
  .list { position: relative; display: grid; gap: 1px; max-height: 262px; overflow-y: auto; padding-right: 4px; }
  .when:not(.both) .list { max-height: 300px; }
  .list button { height: 32px; padding: 0 10px; border: 1px solid transparent; border-radius: var(--radius-button); background: none; cursor: pointer; text-align: left; font: 500 13px var(--font-text); color: var(--ink-secondary); font-variant-numeric: tabular-nums; }
  .list button.hour { color: var(--ink-primary); font-weight: 700; }
  .list button:hover { background: var(--accent-sky-soft); color: var(--accent-sky-deep); }
  .list button.soon { border-color: var(--accent-sky); }
  .list button.on { background: var(--accent-sky); color: var(--ink-on-fill); }
  .sides { display: grid; grid-template-columns: 1fr 1fr; gap: 4px; margin-bottom: 6px; }
  .sides button { display: grid; gap: 1px; padding: 4px 6px; border: 1px solid var(--line-default); border-radius: var(--radius-button); background: none; cursor: pointer; font: 600 12px var(--font-text); color: var(--ink-secondary); text-align: left; }
  .sides button b { font: 700 13px var(--font-text); color: var(--ink-primary); white-space: nowrap; }
  .sides button.on { border-color: var(--accent-sky); background: var(--accent-sky-soft); color: var(--accent-sky-deep); }
  .sides button:disabled { opacity: 0.5; cursor: default; }
  .list button small { margin-left: 6px; font: 500 12px var(--font-text); color: var(--ink-placeholder); }
  .list button.on small { color: var(--ink-on-fill); }
  .remind { display: flex; align-items: center; flex-wrap: wrap; gap: 4px; margin-top: 10px; }
  .remind span { margin-right: 4px; font: 600 12px var(--font-text); color: var(--ink-secondary); }
  .remind button { height: 32px; padding: 0 8px; border: 1px solid var(--line-default); border-radius: var(--radius-button); background: none; cursor: pointer; font: 600 12px var(--font-text); color: var(--ink-primary); }
  .remind button.on { border-color: var(--accent-sky); background: var(--accent-sky-soft); color: var(--accent-sky-deep); }
  .remind button:disabled { opacity: 0.5; cursor: default; }
  .foot { display: flex; align-items: center; gap: 6px; margin-top: 12px; padding-top: 10px; border-top: 1px solid var(--line-default); }
  .sum { flex: 1; display: inline-flex; align-items: center; gap: 6px; font: 600 13px var(--font-text); color: var(--ink-primary); }
  .sum :global(svg) { color: var(--accent-sky-deep); }
</style>
