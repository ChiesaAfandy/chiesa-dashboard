<script lang="ts">
  import { showTime } from '../../core/rules/showtime.svelte';
  // A week with hours (Figma 123/125): 08–24 down the side, events as blocks
  // in their tag's colour, things without a time in the "to do" row on top,
  // the now line in today's column. The hour height follows the space given.
  import type { PageContext } from '../../core/modules';
  import { minutesOf } from '../../core/rules/time';
  import DateMark from './DateMark.svelte';
  import type { CalendarItem, DayInfo } from './items';

  let { ctx, dates, days, hour = 34, onopen }: { ctx: PageContext; dates: string[]; days: Record<string, DayInfo>; hour?: number; onopen: (date: string) => void } = $props();

  const START = 8;
  const END = 24;
  const NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const top = (time: string) => (minutesOf(time) / 60 - START) * hour;
  const nowTop = $derived(top(`${ctx.now.getHours()}.${ctx.now.getMinutes()}`));
  const colour = (item: CalendarItem) => (item.ritual ? 'var(--ritual-purple)' : (ctx.tags.find((t) => t.key === item.tag)?.color ?? 'var(--ink-secondary)'));
  // Times after midnight (01.30) belong to the late evening of the same journal day: show them at the bottom.
  const timed = (list: CalendarItem[]) => list.filter((i) => i.time && minutesOf(i.time) >= START * 60);
</script>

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
    {@const todos = (days[date]?.items ?? []).filter((x) => !x.time)}
    <div class="todo" class:today={date === ctx.today} class:weekend={i >= 5}>
      {#if todos.length}<button class="chip" onclick={() => onopen(date)}>{todos.length === 1 ? todos[0].title : `${todos.length} to do`}</button>{/if}
    </div>
  {/each}

  <div class="scale">
    {#each { length: (END - START) / 2 + 1 } as _, n}<span style:top="{n * 2 * hour}px">{String(START + n * 2).padStart(2, '0')}.00</span>{/each}
  </div>
  {#each dates as date, i (date)}
    <div class="day" class:today={date === ctx.today} class:weekend={i >= 5}>
      {#each { length: (END - START) / 2 - 1 } as _, n}<i class="rule" style:top="{(n + 1) * 2 * hour}px"></i>{/each}
      {#each timed(days[date]?.items ?? []) as item (item.title + item.time)}
        <button class="block" class:ritual={item.ritual} style:top="{top(item.time!)}px" style:--c={colour(item)} onclick={() => onopen(date)}>
          <b>{showTime(item.time)}</b><span>{item.title}</span>
        </button>
      {/each}
      {#if date === ctx.today && nowTop > 0 && nowTop < (END - START) * hour}<i class="now" style:top="{nowTop}px"><em>now</em></i>{/if}
    </div>
  {/each}
</div>

<style>
  .hours { display: grid; grid-template-columns: 44px repeat(7, 1fr); grid-template-rows: 50px 40px calc(var(--hour) * 16); border: 1px solid var(--line-soft); border-radius: 12px; overflow: hidden; background: var(--bg-surface); }
  .corner { border-bottom: 1px solid var(--line-soft); background: var(--day-head); }
  .band { display: flex; align-items: center; justify-content: space-between; padding: 0 6px 0 10px; border: none; border-left: 1px solid var(--line-soft); border-bottom: 1px solid var(--line-soft); background: var(--day-head); cursor: pointer; font: 800 12px var(--font-text); color: var(--ink-secondary); }
  .band.weekend { background: var(--day-weekend-head); }
  .band.today { background: var(--accent-sky); color: var(--ink-on-fill); }
  .band .sun { color: var(--ink-secondary); } /* red only means late (R4c 8); the weekend tint marks Sunday */
  .label { display: grid; place-items: center; font: 700 12px var(--font-text); color: var(--ink-placeholder); border-bottom: 1px solid var(--line-soft); }
  .todo { padding: 7px 5px; border-left: 1px solid var(--line-soft); border-bottom: 1px solid var(--line-soft); }
  .todo.weekend, .day.weekend { background: var(--day-weekend); }
  .todo.today, .day.today { background: var(--accent-sky-soft); }
  .chip { width: 100%; height: 24px; padding: 0 6px; border: none; border-radius: 6px; background: var(--surface-sunken); cursor: pointer; text-align: left; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; font: 700 12px var(--font-text); color: var(--ink-secondary); }
  .scale { position: relative; }
  .scale span { position: absolute; left: 4px; transform: translateY(-50%); font: 600 12px var(--font-text); color: var(--ink-placeholder); }
  .scale span:first-child { transform: none; }
  .day { position: relative; border-left: 1px solid var(--line-soft); }
  .rule { position: absolute; left: 0; right: 0; height: 1px; background: var(--surface-sunken); }
  .block { position: absolute; left: 4px; right: 4px; min-height: 30px; height: var(--hour); display: grid; align-content: start; gap: 1px; padding: 3px 6px 3px 9px; border: none; border-radius: 6px; background: color-mix(in srgb, var(--c) 14%, var(--surface-card)); cursor: pointer; text-align: left; overflow: hidden; }
  .block::before { content: ''; position: absolute; left: 0; top: 3px; bottom: 3px; width: 3px; border-radius: 2px; background: var(--c); }
  .block b { font: 800 12px var(--font-text); color: var(--ink-primary); }
  .block span { font: 600 12px/1.25 var(--font-text); color: var(--ink-primary); overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
  .block.ritual b, .block.ritual span { color: var(--ritual-deep); }
  .now { position: absolute; left: 0; right: 0; height: 2px; background: var(--accent-sky); }
  .now::before { content: ''; position: absolute; left: -4px; top: -3px; width: 8px; height: 8px; border-radius: 50%; background: var(--accent-sky); }
  .now em { position: absolute; right: 4px; top: -15px; font: 800 12px var(--font-text); font-style: normal; color: var(--accent-sky-deep); }
</style>
