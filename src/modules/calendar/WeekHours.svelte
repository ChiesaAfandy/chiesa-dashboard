<script lang="ts">
  import { showSpan, showTime } from '../../core/rules/showtime.svelte';
  // A week with hours (Figma 123/125): 08–24 down the side, events as blocks
  // in their tag's colour, things without a time in the "to do" row on top,
  // the now line in today's column. The hour height follows the space given.
  import type { PageContext } from '../../core/modules';
  import { groups } from '../../core/rules/overlap';
  import { minutesOf } from '../../core/rules/time';
  import DateMark from './DateMark.svelte';
  import { pointOutside } from './outside/write';
  import type { CalendarItem, DayInfo } from './items';

  // `onlist`: a crowded block opens that day's whole list instead (1.8.0); the full page has no `onlist`, so
  // its click picks the day and the day beside the grid lists them (1.9.0 "overview + day").
  // `wide`: the picked day's column is twice as wide and its blocks show their time (1.9.0 F); the other
  // columns show titles only, the place in the grid says the time.
  let { ctx, dates, days, hour = 34, wide, onopen, onlist }: { ctx: PageContext; dates: string[]; days: Record<string, DayInfo>; hour?: number; wide?: string; onopen: (date: string) => void; onlist?: (date: string) => void } = $props();
  const columns = $derived(`44px ${dates.map((d) => (d === wide ? '2fr' : '1fr')).join(' ')}`);

  const START = 8;
  const END = 24;
  const NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const top = (time: string) => (minutesOf(time) / 60 - START) * hour;
  const nowTop = $derived(top(`${ctx.now.getHours()}.${ctx.now.getMinutes()}`));
  const colour = (item: CalendarItem) => (item.ritual ? 'var(--ritual-purple)' : (ctx.tags.find((t) => t.key === item.tag)?.color ?? 'var(--ink-secondary)'));
  // Times after midnight (01.30) belong to the late evening of the same journal day: show them at the bottom.
  const timed = (list: CalendarItem[]) => list.filter((i) => i.time && minutesOf(i.time) >= START * 60);
  // Things at the same time are one block, "3 planned · 1.30–3.30 PM" and their titles (1.9.0 A; side by side they were
  // a few letters wide). A block is as tall as it lasts (an hour without an end), never past the grid's
  // bottom, and on one line when it is too short for two.
  const placed = (list: CalendarItem[]) =>
    groups(timed(list)).map((g) => {
      const height = Math.max(30, ((Math.min(g.end, END * 60) - g.start) / 60) * hour);
      const y = Math.min((g.start / 60 - START) * hour, (END - START) * hour - height);
      return { items: g.items, height, y, one: height < 38, start: g.start, end: g.end };
    });
</script>

<div class="hours" style:--hour="{hour}px" style:grid-template-columns={columns}>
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
      {#each placed(days[date]?.items ?? []) as p, i (`${p.items[0].outside?.id ?? p.items[0].module}:${p.items[0].title}:${p.items[0].time}:${i}`)}
        {#if p.items.length === 1}
          {@const it = p.items[0]}
          <button class="block" class:ritual={it.ritual} class:outside={!!it.outside} class:free={it.outside?.free} class:one={p.one} style:top="{p.y}px" style:height="{p.height}px"
            style:--c={it.outside?.colour ?? colour(it)} onclick={() => onopen(date)} oncontextmenu={() => pointOutside(it)} title="{showTime(it.time)} {it.title}{it.outside ? ` · ${it.outside.name}` : ''}">
            {#if date === wide}<b>{showTime(it.time)}</b>{/if}<span>{it.title}</span>
          </button>
        {:else}
          <button class="block group" class:one={p.one} style:top="{p.y}px" style:height="{p.height}px" onclick={() => (onlist ? onlist(date) : onopen(date))}
            title={p.items.map((x) => `${showTime(x.time)} ${x.title}`).join('\n')}>
            <!-- "planned", the dashboard's own count word; the span when the column is wide (Chiesa 9 Dec 20.32) -->
            <b class="count"><span>{p.items.length} planned</span>{#if date === wide}<span>· {showSpan(p.start, p.end)}</span>{/if}</b>{#each p.items.slice(0, Math.max(0, Math.floor((p.height - 8) / 18.2) - 1)) as x, k (k)}<span>{x.title}</span>{/each}
          </button>
        {/if}
      {/each}
      {#if date === ctx.today && nowTop > 0 && nowTop < (END - START) * hour}<i class="now" style:top="{nowTop}px" title="now"></i>{/if}
    </div>
  {/each}
</div>

<style>
  .hours { display: grid; grid-template-columns: 44px repeat(7, 1fr); grid-template-rows: 50px minmax(40px, auto) calc(var(--hour) * 16); border: 1px solid var(--line-soft); border-radius: 12px; overflow: hidden; background: var(--bg-surface); }
  .corner { border-bottom: 1px solid var(--line-soft); background: var(--day-head); }
  .band { display: flex; align-items: center; justify-content: flex-start; gap: 6px; padding: 0 6px 0 10px; border: none; border-left: 1px solid var(--line-soft); border-bottom: 1px solid var(--line-soft); background: var(--day-head); cursor: pointer; font: 800 var(--type-label) var(--font-text); color: var(--ink-secondary); }
  .band.weekend { background: var(--day-weekend-head); }
  .band.today { background: var(--accent-sky); color: var(--ink-on-fill); }
  .band .sun { color: var(--ink-secondary); } /* red only means late (R4c 8); the weekend tint marks Sunday */
  .label { display: grid; place-items: center; font: 700 var(--type-label) var(--font-text); color: var(--ink-placeholder); border-bottom: 1px solid var(--line-soft); }
  .todo { padding: 7px 5px; border-left: 1px solid var(--line-soft); border-bottom: 1px solid var(--line-soft); }
  .todo.weekend, .day.weekend { background: var(--day-weekend); }
  .todo.today, .day.today { background: var(--accent-sky-soft); }
  .chip { width: 100%; height: 24px; padding: 0 6px; border: none; border-radius: 6px; background: var(--surface-sunken); cursor: pointer; text-align: left; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; font: 700 var(--type-label) var(--font-text); color: var(--ink-secondary); }
  .todo { display: grid; gap: 3px; align-content: start; }
  .chip.outside { background: none; box-shadow: inset 0 0 0 1.5px color-mix(in srgb, var(--c), var(--text-strong) var(--tag-lift)); color: var(--ink-primary); }
  .scale { position: relative; }
  .scale span { position: absolute; left: 4px; transform: translateY(-50%); font: 600 var(--type-label) var(--font-text); color: var(--ink-placeholder); }
  .scale span:first-child { transform: none; }
  .scale span:last-child { transform: translateY(-100%); } /* 24.00 sits inside the grid, not half under it */
  .day { position: relative; border-left: 1px solid var(--line-soft); }
  .rule { position: absolute; left: 0; right: 0; height: 1px; background: var(--surface-sunken); }
  .block { position: absolute; left: 4px; width: calc(100% - 8px); min-height: 30px; display: grid; align-content: start; gap: 1px; padding: 3px 6px 3px 9px; border: none; border-radius: 6px; background: color-mix(in srgb, var(--c) 14%, var(--surface-card)); cursor: pointer; text-align: left; overflow: hidden; }
  .block::before { content: ''; position: absolute; left: 0; top: 3px; bottom: 3px; width: 3px; border-radius: 2px; background: var(--c); }
  .block b { font: 800 var(--type-scan)/1.3 var(--font-text); color: var(--ink-primary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .block span { font: 600 var(--type-scan)/1.3 var(--font-text); color: var(--ink-primary); overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
  /* A crowded hour (1.9.0 A): one neutral block, the count, then the titles as far as they fit. */
  .block.group { background: color-mix(in srgb, var(--ink-primary) 7%, var(--bg-surface)); box-shadow: inset 0 0 0 1px var(--line-default); } /* solid: the now line goes under it */
  .block.group::before { display: none; }
  .block.group b { color: var(--accent-sky-deep); }
  /* The span drops out whole when the column is too narrow for it (a wrapped second part is hidden), never "1.30–3.30 …". */
  .block.group { display: flex; flex-direction: column; }
  .block.group > * { flex: none; } /* lines keep their height; the block hides what doesn't fit */
  .block.group .count { display: flex; flex-wrap: wrap; column-gap: 4px; height: 1.3em; overflow: hidden; }
  .block.group .count span { font: inherit; color: inherit; white-space: nowrap; }
  .block.one { display: flex; align-items: center; gap: 4px; }
  .block.one b { flex: none; }
  .block.one span { min-width: 0; }
  /* Outside calendars (R12 D10): hollow, outlined in the calendar's colour. */
  .block.outside { background: color-mix(in srgb, var(--bg-surface) 70%, transparent); box-shadow: inset 0 0 0 1.5px color-mix(in srgb, var(--c), var(--text-strong) var(--tag-lift)); }
  .block.outside::before { display: none; }
  .block.free { box-shadow: none; outline: 1.5px dashed color-mix(in srgb, var(--c), var(--text-strong) var(--tag-lift)); outline-offset: -1.5px; }
  .block.ritual b, .block.ritual span { color: var(--ritual-deep); }
  /* Under the blocks (1.9.0): across a block it read like a strike-through; the dot and the bare grid still show it. */
  .now { position: absolute; z-index: 0; left: 0; right: 0; height: 2px; background: var(--accent-sky); }
  .block { z-index: 1; }
  .now::before { content: ''; position: absolute; left: -4px; top: -3px; width: 8px; height: 8px; border-radius: 50%; background: var(--accent-sky); }
</style>
