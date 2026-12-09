<script lang="ts">
  import { showTime } from '../../core/rules/showtime.svelte';
  // A week with hours (Figma 123/125): 08–24 down the side, events as blocks
  // in their tag's colour, things without a time in the "to do" row on top,
  // the now line in today's column. The hour height follows the space given.
  import type { PageContext } from '../../core/modules';
  import { lanes, overlaps, spanOf } from '../../core/rules/overlap';
  import { minutesOf } from '../../core/rules/time';
  import DateMark from './DateMark.svelte';
  import { offerWrite } from './outside/write';
  import type { CalendarItem, DayInfo } from './items';

  // `onlist`: a block sharing its hour opens that day's whole list instead (1.8.0, item 9: three side by
  // side are only a few letters wide). The full page already shows the picked day's list beside it.
  let { ctx, dates, days, hour = 34, onopen, onlist }: { ctx: PageContext; dates: string[]; days: Record<string, DayInfo>; hour?: number; onopen: (date: string) => void; onlist?: (date: string) => void } = $props();

  const START = 8;
  const END = 24;
  const NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const top = (time: string) => (minutesOf(time) / 60 - START) * hour;
  const nowTop = $derived(top(`${ctx.now.getHours()}.${ctx.now.getMinutes()}`));
  const colour = (item: CalendarItem) => (item.ritual ? 'var(--ritual-purple)' : (ctx.tags.find((t) => t.key === item.tag)?.color ?? 'var(--ink-secondary)'));
  // Times after midnight (01.30) belong to the late evening of the same journal day: show them at the bottom.
  const timed = (list: CalendarItem[]) => list.filter((i) => i.time && minutesOf(i.time) >= START * 60);
  // Things at the same time sit side by side (R12 D17, the Google way), up to three; a fourth and
  // more show as "+n" on the third. A block is as tall as it lasts (an hour without an end).
  const MAX = 3;
  const placed = (list: CalendarItem[]) => {
    const items = timed(list);
    const at = lanes(items);
    return items
      .map((item, i) => {
        const lane = at[i]!;
        const span = spanOf(item)!;
        const hidden = lane.lane === MAX - 1 ? items.filter((o, j) => at[j]!.lane >= MAX && overlaps(item, o)).length : 0;
        const height = Math.max(30, ((Math.min(span.end, END * 60) - span.start) / 60) * hour);
        // Never past the bottom of the grid (9 Dec: a 23.30 call ran off it), and too short for
        // two lines (half an hour) → time and title on one line instead of a cut second line.
        const y = Math.min(top(item.time!), (END - START) * hour - height);
        return { item, lane: lane.lane, of: Math.min(lane.of, MAX), hidden, height, y, one: height < 38 };
      })
      .filter((p) => p.lane < MAX);
  };</script>

<div class="hours" style:--hour="{hour}px">
  <span class="corner"></span>
  {#each dates as date, i (date)}
    <button class="band" class:today={date === ctx.today} class:weekend={i >= 5} onclick={() => onopen(date)}>
      <span class:sun={i === 6}>{NAMES[i]}</span>
      <DateMark num={Number(date.slice(8))} size={26} today={false} closed={days[date]?.closed} dim={date < ctx.today} />
    </button>
  {/each}

  <span class="label todo-label">to do</span>
  {#each dates as date, i (date)}
    {@const todos = (days[date]?.items ?? []).filter((x) => !x.time && !x.outside)}
    {@const allDay = (days[date]?.items ?? []).filter((x) => !x.time && x.outside)}
    <div class="todo" class:today={date === ctx.today} class:weekend={i >= 5}>
      {#each allDay.slice(0, 1) as a (a.title)}<button class="chip outside" style:--c={a.outside!.colour} onclick={() => onopen(date)} title="{a.title} · {a.outside!.name}">{a.title}</button>{/each}
      {#if todos.length}<button class="chip" onclick={() => onopen(date)}>{todos.length === 1 ? todos[0].title : `${todos.length} to do`}</button>{/if}
    </div>
  {/each}

  <div class="scale">
    {#each { length: (END - START) / 2 + 1 } as _, n}<span style:top="{n * 2 * hour}px">{String(START + n * 2).padStart(2, '0')}.00</span>{/each}
  </div>
  {#each dates as date, i (date)}
    <div class="day" class:today={date === ctx.today} class:weekend={i >= 5}>
      {#each { length: (END - START) / 2 - 1 } as _, n}<i class="rule" style:top="{(n + 1) * 2 * hour}px"></i>{/each}
      {#each placed(days[date]?.items ?? []) as p, i (`${p.item.outside?.id ?? p.item.module}:${p.item.title}:${p.item.time}:${i}`)}
        <button class="block" class:ritual={p.item.ritual} class:outside={!!p.item.outside} class:free={p.item.outside?.free} class:narrow={p.of > 1} class:one={p.one && p.of === 1} style:top="{p.y}px" style:height="{p.height}px"
          style:--lane={p.lane} style:--of={p.of} style:--c={p.item.outside?.colour ?? colour(p.item)} onclick={() => (p.of > 1 && onlist ? onlist(date) : onopen(date))} oncontextmenu={() => offerWrite(p.item)} title="{showTime(p.item.time)} {p.item.title}{p.item.outside ? ` · ${p.item.outside.name}` : ''}{p.of > 1 && onlist ? ' · opens the day’s list' : ''}">
          {#if p.of === 1}<b>{showTime(p.item.time)}</b>{/if}<span>{#if p.hidden}<em class="more">+{p.hidden}</em>{/if}{p.item.title}</span>
        </button>
      {/each}
      {#if date === ctx.today && nowTop > 0 && nowTop < (END - START) * hour}<i class="now" style:top="{nowTop}px" title="now"></i>{/if}
    </div>
  {/each}
</div>

<style>
  .hours { display: grid; grid-template-columns: 44px repeat(7, 1fr); grid-template-rows: 50px minmax(40px, auto) calc(var(--hour) * 16); border: 1px solid var(--line-soft); border-radius: 12px; overflow: hidden; background: var(--bg-surface); }
  .corner { border-bottom: 1px solid var(--line-soft); background: var(--day-head); }
  .band { display: flex; align-items: center; justify-content: flex-start; gap: 6px; padding: 0 6px 0 10px; border: none; border-left: 1px solid var(--line-soft); border-bottom: 1px solid var(--line-soft); background: var(--day-head); cursor: pointer; font: 800 12px var(--font-text); color: var(--ink-secondary); }
  .band.weekend { background: var(--day-weekend-head); }
  .band.today { background: var(--accent-sky); color: var(--ink-on-fill); }
  .band .sun { color: var(--ink-secondary); } /* red only means late (R4c 8); the weekend tint marks Sunday */
  .label { display: grid; place-items: center; font: 700 12px var(--font-text); color: var(--ink-placeholder); border-bottom: 1px solid var(--line-soft); }
  .todo { padding: 7px 5px; border-left: 1px solid var(--line-soft); border-bottom: 1px solid var(--line-soft); }
  .todo.weekend, .day.weekend { background: var(--day-weekend); }
  .todo.today, .day.today { background: var(--accent-sky-soft); }
  .chip { width: 100%; height: 24px; padding: 0 6px; border: none; border-radius: 6px; background: var(--surface-sunken); cursor: pointer; text-align: left; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; font: 700 12px var(--font-text); color: var(--ink-secondary); }
  .todo { display: grid; gap: 3px; align-content: start; }
  .chip.outside { background: none; box-shadow: inset 0 0 0 1.5px color-mix(in srgb, var(--c), var(--text-strong) var(--tag-lift)); color: var(--ink-primary); }
  .scale { position: relative; }
  .scale span { position: absolute; left: 4px; transform: translateY(-50%); font: 600 12px var(--font-text); color: var(--ink-placeholder); }
  .scale span:first-child { transform: none; }
  .scale span:last-child { transform: translateY(-100%); } /* 24.00 sits inside the grid, not half under it */
  .day { position: relative; border-left: 1px solid var(--line-soft); }
  .rule { position: absolute; left: 0; right: 0; height: 1px; background: var(--surface-sunken); }
  .block { position: absolute; left: calc(4px + (100% - 8px) * var(--lane) / var(--of)); width: calc((100% - 8px) / var(--of) - 2px); min-height: 30px; display: grid; align-content: start; gap: 1px; padding: 3px 6px 3px 9px; border: none; border-radius: 6px; background: color-mix(in srgb, var(--c) 14%, var(--surface-card)); cursor: pointer; text-align: left; overflow: hidden; }
  .block::before { content: ''; position: absolute; left: 0; top: 3px; bottom: 3px; width: 3px; border-radius: 2px; background: var(--c); }
  .block b { font: 800 12px var(--font-text); color: var(--ink-primary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .block span { font: 600 12px/1.25 var(--font-text); color: var(--ink-primary); overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
  /* Side by side, the place says the time (Google's way): the title alone, up to two lines. */
  .block.narrow { padding: 3px 2px 3px 7px; }
  .block.one { display: flex; align-items: center; gap: 4px; }
  .block.one b { flex: none; }
  .block.one span { min-width: 0; }
  /* Outside calendars (R12 D10): hollow, outlined in the calendar's colour. */
  .block.outside { background: color-mix(in srgb, var(--bg-surface) 70%, transparent); box-shadow: inset 0 0 0 1.5px color-mix(in srgb, var(--c), var(--text-strong) var(--tag-lift)); }
  .block.outside::before { display: none; }
  .block.free { box-shadow: none; outline: 1.5px dashed color-mix(in srgb, var(--c), var(--text-strong) var(--tag-lift)); outline-offset: -1.5px; }
  .block.narrow span { white-space: normal; overflow-wrap: normal; display: -webkit-box; -webkit-line-clamp: 2; line-clamp: 2; -webkit-box-orient: vertical; }
  .block .more { margin-right: 4px; font: 800 12px var(--font-text); font-style: normal; color: var(--ink-secondary); }
  .block.ritual b, .block.ritual span { color: var(--ritual-deep); }
  .now { position: absolute; left: 0; right: 0; height: 2px; background: var(--accent-sky); }
  .now::before { content: ''; position: absolute; left: -4px; top: -3px; width: 8px; height: 8px; border-radius: 50%; background: var(--accent-sky); }
  .now { z-index: 1; }
</style>
