<script lang="ts">
  import { showTime } from '../../core/rules/showtime.svelte';
  // A month as a table (Figma 119/120): a band with the day names (from the
  // attendance boards), then 6 weeks of cells. Each cell: the diamond date,
  // the first lines of that day, "+n more"; ✓ when the day was closed; today
  // sky with a TODAY chip; the picked day ringed. Click picks, click again opens.
  import { shortDate } from '../../core/rules/time';
  import DateMark from './DateMark.svelte';
  import { monthCells, monthWeeks, type DayInfo } from './items';

  let {
    month,
    today,
    days,
    done = {},
    picked,
    rowHeight = 90,
    height,
    lines = 2,
    compact = false,
    onpick,
  }: {
    month: string;
    today: string;
    days: Record<string, DayInfo>;
    /** Things finished per past day (R12 D20): a quiet "12 done". */
    done?: Record<string, number>;
    picked?: string;
    /** 0 = the six weeks share the height there is (the panel: the last week was cut off, report 30 Nov 01.19). */
    rowHeight?: number;
    /** The table's whole height: the month's weeks share it, and the lines follow the row height (1.9.0 H). */
    height?: number;
    lines?: number;
    /** One title per cell with "+n", no bottom row (the expanded sheet: the day under the table reads, 1.9.0 J). */
    compact?: boolean;
    onpick: (date: string) => void;
  } = $props();

  const NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  // A month is only as tall as its weeks (1.9.0 H). Overview + day (1.9.0): cells say what is there
  // in 14 px titles without times; the picked day beside or under the table has the times.
  const weeks = $derived(monthWeeks(month));
  const row = $derived(height ? Math.floor((height - 28) / weeks) : rowHeight);
  const fits = $derived(height ? Math.max(2, Math.floor((row - 38) / 20)) : lines);
  // Outside calendars stay quiet on the month (R12 D10, tried 9 Dec: a "1 Work" chip on every weekday
  // was noise): timed events are the calendar's letter beside the date (W, W 2); an all-day
  // event (a holiday) says its name under the journal's lines. Today's cell leaves them out: the day
  // list under the month shows today's events, and TODAY needs the room.
  const outsideGroups = (items: DayInfo['items']) => {
    const groups = new Map<string, { id: string; colour: string; name: string; mark: string; list: DayInfo['items'] }>();
    for (const i of items.filter((x) => x.outside)) {
      const g = groups.get(i.outside!.id) ?? { id: i.outside!.id, colour: i.outside!.colour, name: i.outside!.name, mark: i.outside!.mark, list: [] };
      g.list.push(i);
      groups.set(g.id, g);
    }
    return [...groups.values()].map((g) => ({
      ...g,
      label: g.list.length === 1 && !g.list[0].time ? g.list[0].title : `${g.list.length} ${g.name}`,
      titles: `${g.name}: ${g.list.map((i) => `${i.time ? `${showTime(i.time)} ` : ''}${i.title}`).join(' · ')}`,
    }));
  };
</script>

<div class="table" class:fill={!rowHeight && !height} class:compact style:--row="{row}px" style:--weeks={weeks} role="grid" aria-label="Month">
  {#each NAMES as n, i}<span class="name" class:weekend={i >= 5} class:sat={i === 5} class:sun={i === 6}>{n}</span>{/each}
  {#each monthCells(month, weeks) as date, i (date)}
    {@const day = days[date]}
    {@const items = day?.items ?? []}
    {@const other = date.slice(0, 7) !== month}
    <button class="cell" class:other class:weekend={i % 7 >= 5} class:today={date === today} class:picked={date === picked} onclick={() => onpick(date)} title={shortDate(date)}>
      <span class="top">
        <span class="when" class:closed={!other && day?.closed}>
          <DateMark num={Number(date.slice(8))} today={date === today && !other} closed={!other && day?.closed} dim={other || date < today} size={26} />
          {#if !other && date !== today}
            {#each outsideGroups(items.filter((i) => i.time)) as g (g.id)}<i class="om" style:--c={g.colour} title={g.titles}>{g.mark}{#if g.list.length > 1}<small>{g.list.length}</small>{/if}</i>{/each}
          {/if}
        </span>
        {#if date === today && !other}<span class="chip">TODAY</span>{/if}
      </span>
      {#if !other}
        {@const mine = items.filter((i) => !i.outside)}
        {@const allDay = items.filter((i) => i.outside && !i.time)}
        {@const foot = !compact && (allDay.length > 0 || mine.length > fits || (!!done[date] && date <= today))}
        <!-- the bottom row takes one line's place, so it is never pushed out of the cell (9 Dec) -->
        {@const shown = compact ? 1 : foot ? Math.max(1, fits - 1) : fits}
        {#each mine.slice(0, shown) as item, i (`${item.outside?.id ?? item.module}:${item.title}:${item.time ?? ''}:${i}`)}
          <span class="line" class:ritual={item.ritual}>
            {#if !item.time}<i class="task"></i>{/if}<span>{item.title}</span>{#if compact && mine.length > 1}<em class="plus">+{mine.length - 1}</em>{/if}
          </span>
        {/each}
        {#if compact && !mine.length && allDay.length}<i class="oc" style:--c={allDay[0].outside!.colour} title="{allDay[0].title} · {allDay[0].outside!.name}">{allDay[0].title}</i>{/if}
        {#if foot}
          <!-- one bottom row: the holiday, "+n more", "n done" (9 Dec: "+9 more" was pushed under "1 done") -->
          <span class="foot">
            {#each allDay.slice(0, 1) as d (d.title)}<i class="oc" style:--c={d.outside!.colour} title="{d.title} · {d.outside!.name}">{d.title}</i>{/each}
            {#if mine.length > shown}<span class="more">+{mine.length - shown} more</span>{/if}
            {#if done[date] && date <= today}<span class="did" title="Finished that day (the Activity log)">{done[date]} done</span>{/if}
          </span>
        {/if}
      {/if}
    </button>
  {/each}
</div>

<style>
  .table { display: grid; grid-template-columns: repeat(7, 1fr); grid-auto-rows: var(--row); grid-template-rows: 28px; border: 1px solid var(--line-soft); border-radius: 12px; overflow: hidden; background: var(--bg-surface); }
  .table.fill { flex: 1 1 auto; min-height: 0; grid-template-rows: 28px repeat(var(--weeks), minmax(0, 1fr)); grid-auto-rows: auto; }
  .table.compact { flex: none; }
  .fill .cell { min-height: 0; overflow: hidden; gap: 0; padding-top: 3px; padding-bottom: 2px; }
  .name { display: grid; place-items: center; background: var(--day-head); border-bottom: 1px solid var(--line-soft); font: 800 var(--type-label) var(--font-text); color: var(--ink-secondary); }
  .name.weekend { background: var(--day-weekend-head); }
  .name.sat { color: var(--day-weekend-text); }
  .name.sun { color: var(--day-weekend-text); } /* like Saturday: red only means late (R4c 8) */
  .cell { display: flex; flex-direction: column; align-items: stretch; gap: 1px; min-width: 0; padding: 4px 8px; border: none; border-left: 1px solid var(--line-soft); border-top: 1px solid var(--line-soft); background: none; cursor: pointer; text-align: left; font: inherit; color: inherit; overflow: hidden; }
  .cell:nth-child(7n + 8) { border-left: none; }
  .cell.weekend { background: var(--day-weekend); }
  .cell.today { background: var(--accent-sky-soft); }
  .cell.picked { box-shadow: inset 0 0 0 2px var(--accent-sky-deep); border-radius: 4px; }
  .cell.other { background: var(--surface-faint); }
  .cell.other :global(.mark) { opacity: 0.45; }
  .cell:hover:not(.other) { background: var(--accent-sky-soft); }
  .top { display: flex; align-items: center; justify-content: space-between; margin: -2px 0 0 -4px; }
  .chip { padding: 1px 6px; border-radius: 4px; background: var(--accent-sky); font: 900 var(--type-label)/1.5 var(--font-text); color: var(--ink-on-fill); letter-spacing: 0.4px; }
  .line { display: flex; align-items: center; gap: 5px; min-width: 0; font: 600 var(--type-scan)/1.4 var(--font-text); color: var(--ink-primary); }
  .plus { flex: none; margin-left: auto; font: 700 var(--type-label) var(--font-text); font-style: normal; color: var(--ink-secondary); }
  .line span { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
  .line.ritual { color: var(--ritual-deep); }
  .task { flex: none; width: 6px; height: 6px; margin: 0 2px; transform: rotate(45deg); border: 1.3px solid var(--ink-secondary); border-radius: 1px; }
  .more { flex: none; font: 700 var(--type-label) var(--font-text); color: var(--ink-secondary); white-space: nowrap; }
  .when { display: inline-flex; align-items: center; gap: 4px; min-width: 0; }
  .om { display: inline-flex; align-items: center; gap: 2px; height: 18px; padding: 0 4px; border-radius: var(--radius-chip); box-shadow: inset 0 0 0 1.5px color-mix(in srgb, var(--c), var(--text-strong) var(--tag-lift)); font: 800 var(--type-label)/1 var(--font-text); font-style: normal; color: color-mix(in srgb, var(--c), var(--text-strong) var(--tag-lift)); }
  .om small { font: 700 var(--type-label)/1 var(--font-text); color: var(--ink-secondary); }
  .foot { display: flex; align-items: center; gap: 4px; margin-top: auto; padding-top: 2px; min-width: 0; }
  .did { margin-left: auto; flex: none; font: 600 var(--type-label) var(--font-text); color: var(--ink-placeholder); white-space: nowrap; }
  .oc { max-width: 100%; padding: 0 5px; border-radius: var(--radius-chip); box-shadow: inset 0 0 0 1.5px color-mix(in srgb, var(--c), var(--text-strong) var(--tag-lift)); overflow: hidden; white-space: nowrap; text-overflow: ellipsis; font: 700 var(--type-label)/18px var(--font-text); font-style: normal; color: var(--ink-primary); }
</style>
