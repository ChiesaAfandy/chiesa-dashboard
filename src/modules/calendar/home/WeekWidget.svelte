<script lang="ts">
  import { untrack } from 'svelte';
  import { cardPress, toggleSheet } from '../../../ui/cardPress';
  import { addDays, dateOf, minutesOf, shortDate, showTime, weekdayIndex } from '../../../core/dates';
  import TitleTag from '../../../ui/TitleTag.svelte';
  // The Calendar's widget (level 0, Figma 117 "This week"): a small table of
  // the week. Day names in a band, a diamond date, dots for what is on it
  // (sky = event, hollow = task, purple = ritual), "n planned". Today's column
  // is sky; a closed day has a purple ✓. Click a day: the panel on that day.
  // Like every Home card (R4b, E1): the card or "Open ›" opens its sheet (the page you
  // saw last); the title is a label. A day: the other side follows it
  // when both are open and linked, otherwise its day in the panel.
  import type { SlotProps } from '../../../core/modules';
  import DateMark from '../DateMark.svelte';
  import { daysBetween, mondayOf, nextTimed, type DayInfo, type Next } from '../items';
  import { shownOnHome } from '../outside/feeds.svelte';
  import { hoverRows } from '../../../ui/hoverList';
  import { tipList } from '../../../ui/tipList';

  let { ctx }: SlotProps = $props();

  const monday = $derived(mondayOf(ctx.today));
  const dates = $derived(Array.from({ length: 7 }, (_, i) => addDays(monday, i)));
  let fetched = $state<Record<string, DayInfo>>({});
  // Home: outside calendars only while Show on Home lets them (R12 D13), checked against the clock as it's drawn.
  const days = $derived(Object.fromEntries(Object.entries(fetched).map(([k, d]) => [k, { ...d, items: d.items.filter((i) => shownOnHome(i, ctx.now)) }])) as Record<string, DayInfo>);
  $effect(() => {
    void ctx.version;
    void daysBetween(ctx, dates[0], dates[6], true).then((found) => (fetched = found));
  });

  const NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const own = (n: number, day?: DayInfo) => n - (day?.items.filter((i) => i.outside).length ?? 0);
  const planned = $derived(Object.values(days).reduce((n, d) => n + d.items.filter((i) => !i.outside).length, 0));
  const closed = $derived(Object.values(days).filter((d) => d.closed).length);
  const range = $derived(`${Number(dates[0].slice(8))} – ${shortDate(dates[6]).replace(/^\w+ /, '')}`);

  // The next timed thing from now on, this week or later.
  let next = $state<Next>(null);
  $effect(() => {
    void ctx.version;
    void ctx.now;
    void nextTimed(ctx).then((n) => (next = n));
  });

  // Journal dots first, then an outlined dot per outside event in its calendar's colour (up to 5 in all).
  const kinds = (d: DayInfo | undefined) => {
    const items = d?.items ?? [];
    const mine = items.filter((i) => !i.outside).slice(0, 4).map((i) => ({ k: i.ritual ? 'ritual' : i.kind === 'task' ? 'task' : 'event', c: undefined as string | undefined }));
    const theirs = items.filter((i) => i.outside).slice(0, Math.max(1, 5 - mine.length)).map((i) => ({ k: 'outside', c: i.outside!.colour }));
    return [...mine, ...theirs].slice(0, 5);
  };
  // A day's count shows what it is (D16, 1.16.0): its own items, timed first, then the to-dos; outside events stay out.
  const listFor = (date: string) => {
    const day = days[date];
    return day && own(day.items.length, day) ? hoverRows(shortDate(date), day.items, { dayStart: minutesOf(ctx.clock.dayStartsAt), show: showTime, colour: (i) => (i.ritual ? 'var(--ritual-purple)' : ctx.tags.find((t) => t.key === i.tag)?.color) }) : null;
  };
  const peek = () => ctx.peek('calendar');
  let focusDay = $state(untrack(() => weekdayIndex(dateOf(ctx.today)))); // the arrow keys' starting day: today's column
  function weekKeys(event: KeyboardEvent) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    focusDay = (focusDay + (event.key === 'ArrowRight' ? 1 : 6)) % 7;
    (event.currentTarget as HTMLElement).querySelectorAll<HTMLElement>('button')[focusDay]?.focus();
  }
  const openDay = (date: string, event: MouseEvent) => {
    event.stopPropagation();
    // The small sheet on that day, like every card (flow review S1); linked: the other side follows.
    if (!ctx.linked.pick(date)) ctx.peek('calendar', 'week', date);
  };
</script>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<div class="card" data-hit use:cardPress onclick={(event) => { if (!(event.target as HTMLElement).closest('button')) toggleSheet(ctx, 'calendar'); }}>
  <div class="head">
    <TitleTag text="This week" />
    <span class="meta label-s">{range} · {planned} planned{closed ? ` · ${closed} ${closed === 1 ? 'day' : 'days'} closed` : ''}</span>
  </div>

  <!-- One Tab stop, ← → move between the days (audit I6; WAI-ARIA toolbar pattern). -->
  <div class="week" role="toolbar" aria-label="This week" tabindex="-1" onkeydown={weekKeys}>
    {#each dates as date, i (date)}
      {@const day = days[date]}
      {@const n = day?.items.length ?? 0}
      <button class="col" class:today={date === ctx.today} class:weekend={i >= 5} tabindex={i === focusDay ? 0 : -1} onclick={(e) => openDay(date, e)} aria-label="Open {shortDate(date)}" title={own(n, day) ? undefined : `Open ${shortDate(date)}`} use:tipList={own(n, day) ? { list: () => listFor(date) } : null}>
        <span class="name" class:sun={i === 6}>{NAMES[i]}</span>
        <span class="date"><DateMark num={Number(date.slice(8))} today={date === ctx.today} closed={day?.closed} dim={date < ctx.today} size={30} /></span>
        <span class="dots">{#each kinds(day) as k}<i class={k.k} style:--c={k.c}></i>{/each}</span>
        <!-- the number alone at 13 px ("11 planned" broke over two lines in a 67 px column, 1.9.0) -->
        <span class="count">{own(n, day) || ''}</span>
      </button>
    {/each}
  </div>

  <div class="foot">
    {#if next}
      <span class="dot"></span><b>Next</b>
      <span class="next">{next.date === ctx.today ? 'Today' : shortDate(next.date).replace(/ \w+$/, '')} · {showTime(next.time)} {next.title}{#if next.from}<span class="from">&nbsp;· {next.from}</span>{/if}</span>
    {:else}
      <span class="next quiet">Nothing timed in the next two weeks</span>
    {/if}
    <button class="btn small quiet open" onclick={(e) => { e.stopPropagation(); peek(); }}>Open ›</button>
  </div>
</div>

<style>
  /* A clickable card answers the mouse (audit I8). */
  .card {
    padding: 18px 24px 14px;
    background: var(--surface-glass);
    border: 1px solid var(--line-default);
    border-radius: var(--radius-glass);
    box-shadow: var(--shadow-card);
    cursor: pointer;
  }
  .head { display: flex; align-items: center; gap: 14px; margin-bottom: 14px; }
  .meta { color: var(--ink-secondary); }

  .week { display: grid; grid-template-columns: repeat(7, 1fr); border: 1px solid var(--line-soft); border-radius: 12px; overflow: hidden; background: var(--bg-surface); }
  .col { display: grid; justify-items: center; gap: 4px; padding: 0 0 8px; border: none; border-left: 1px solid var(--line-soft); background: none; cursor: pointer; font: inherit; color: inherit; }
  .col:first-child { border-left: none; }
  .col { transition: background var(--motion-fast) ease; }
  .col:hover { background: var(--accent-sky-soft); }
  .col:active { background: color-mix(in srgb, var(--accent-sky) 18%, var(--accent-sky-soft)); }
  .col.weekend { background: var(--day-weekend); }
  .col.today { background: var(--accent-sky-soft); }
  .name { justify-self: stretch; padding: 5px 0; background: var(--day-head); border-bottom: 1px solid var(--line-soft); font: 800 var(--type-label)/1.2 var(--font-text); color: var(--ink-secondary); }
  .weekend .name { background: var(--day-weekend-head); }
  .today .name { background: var(--accent-sky); color: var(--ink-on-fill); }
  .name.sun { color: var(--ink-secondary); } /* red only means late (R4c 8); the weekend tint marks Sunday */
  .today .name.sun { color: var(--ink-on-fill); }
  .date { margin-top: 4px; }
  .dots { display: flex; gap: 5px; height: 8px; align-items: center; }
  .dots i { width: 6px; height: 6px; border-radius: 50%; background: var(--accent-sky); }
  .dots i.task { width: 6px; height: 6px; border-radius: 1px; transform: rotate(45deg); background: none; border: 1.3px solid var(--ink-secondary); }
  .dots i.ritual { background: var(--ritual-purple); }
  .dots i.outside { background: none; border: 1.5px solid color-mix(in srgb, var(--c), var(--text-strong) var(--tag-lift)); }
  .from { color: var(--ink-secondary); }
  .count { white-space: nowrap; font: 700 var(--type-label) var(--font-text); color: var(--ink-secondary); }
  .today .count { color: var(--accent-sky-deep); }

  .foot { display: flex; align-items: center; gap: 8px; margin-top: 12px; padding-top: 10px; border-top: 1px solid var(--line-soft); font: 600 var(--type-scan) var(--font-text); }
  .dot { width: 8px; height: 8px; border-radius: 50%; background: var(--accent-sky); }
  b { font: 800 var(--type-label) var(--font-text); color: var(--accent-sky-deep); }
  .next { color: var(--ink-primary); overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
  .next.quiet { color: var(--ink-secondary); }
  .open { margin-left: auto; }
</style>
