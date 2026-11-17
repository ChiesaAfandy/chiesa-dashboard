<script lang="ts">
  // Calendar · Week (Figma 114 and 115). By default seven day columns, each a
  // short list in time order (small panel, Home stays visible). "Show hours"
  // opens the tall panel with an hour grid 08–24: events as blocks, things
  // without a time on the top row, a "now" line on today.
  import type { PageProps } from '../../core/modules';
  import { addDays, dateOf, minutesOf } from '../../core/rules/time';
  import CalendarFrame from './CalendarFrame.svelte';
  import { itemsBetween, mondayOf, type CalendarItem } from './items';

  let { ctx, date: shown }: PageProps = $props();

  const date = $derived(shown ?? ctx.today);
  const monday = $derived(mondayOf(date));
  const days = $derived(Array.from({ length: 7 }, (_, i) => addDays(monday, i)));
  let hours = $state(false);

  let items = $state<CalendarItem[]>([]);
  $effect(() => {
    void ctx.version;
    void itemsBetween(ctx, days[0], days[6]).then((found) => (items = found));
  });
  const on = (day: string) => items.filter((i) => i.date === day);

  const label = (d: string) => dateOf(d).toLocaleDateString('en-GB', { weekday: 'short' });
  const num = (d: string) => dateOf(d).getDate();
  const title = $derived.by(() => {
    const a = dateOf(days[0]);
    const b = dateOf(days[6]);
    const month = (d: Date) => d.toLocaleDateString('en-GB', { month: hours ? 'short' : 'long' });
    return a.getMonth() === b.getMonth() ? `${a.getDate()} – ${b.getDate()} ${month(b)}` : `${a.getDate()} ${month(a)} – ${b.getDate()} ${month(b)}`;
  });
  const go = (d: string) => ctx.open('calendar', 'week', d);
  const nav = $derived({ back: () => go(addDays(monday, -7)), today: () => ctx.open('calendar', 'week'), next: () => go(addDays(monday, 7)), atToday: days.includes(ctx.today) });

  // Hours grid: 08.00 – 24.00.
  const START = 8;
  const HOUR = 35;
  const top = (time: string) => (minutesOf(time) / 60 - START) * HOUR;
  const nowTop = $derived(top(`${ctx.now.getHours()}.${ctx.now.getMinutes()}`));
  const colour = (item: CalendarItem) => (item.ritual ? 'var(--ritual-purple)' : (ctx.tags.find((t) => t.key === item.tag)?.color ?? 'var(--ink-secondary)'));
</script>

{#if !hours}
  <CalendarFrame {ctx} view="week" {title} {date} {nav}>
    <div class="columns">
      {#each days as day (day)}
        {@const list = on(day)}
        <div class="col" class:today={day === ctx.today}>
          <button class="head" onclick={() => ctx.open('journal', 'day', day)} title="Open {label(day)} {num(day)}">
            <span>{label(day)}</span><b class="date"><i></i><span>{num(day)}</span></b>
          </button>
          {#each list.slice(0, 3) as item (item.title + (item.time ?? ''))}
            <button class="card" class:ritual={item.ritual} style:--c={colour(item)} onclick={() => ctx.open('journal', 'day', day)}>
              <span class="t">{item.time ?? 'to do'}</span>
              <span class="n">{item.title}</span>
            </button>
          {:else}
            <span class="free">free</span>
          {/each}
          {#if list.length > 3}<button class="more" onclick={() => ctx.open('journal', 'day', day)}>+{list.length - 3} more</button>{/if}
        </div>
      {/each}
    </div>
    <button class="switch" onclick={() => (hours = true)}>Show hours ›</button>
  </CalendarFrame>
{:else}
  <CalendarFrame {ctx} view="week" {title} {date} tall {nav}>
    <div class="grid">
      <div class="heads">
        <span></span>
        {#each days as day (day)}
          <button class="head" class:today={day === ctx.today} onclick={() => ctx.open('journal', 'day', day)}>
            <span>{label(day)}</span><b class="date"><i></i><span>{num(day)}</span></b>
          </button>
        {/each}
      </div>
      <div class="todos">
        <span></span>
        {#each days as day (day)}
          {@const todos = on(day).filter((i) => !i.time)}
          <span class="todo" style:--c={colour(todos[0] ?? ({} as CalendarItem))}>{todos.length === 1 ? todos[0].title : todos.length ? `${todos.length} to do` : ''}</span>
        {/each}
      </div>
      <div class="hours" style:height="{16 * HOUR}px">
        {#each { length: 9 } as _, i}
          <span class="hour" style:top="{i * 2 * HOUR}px"><b>{String(START + i * 2).padStart(2, '0')}.00</b></span>
        {/each}
        {#each days as day, col (day)}
          {#if day === ctx.today}
            <span class="today-col" style:left="calc(48px + {col} * (100% - 48px) / 7)"></span>
            {#if nowTop >= 0}<span class="now" style:left="calc(48px + {col} * (100% - 48px) / 7)" style:top="{nowTop}px"><i></i></span>{/if}
          {/if}
          {#each on(day).filter((i) => i.time && minutesOf(i.time) >= START * 60) as item (item.title + item.time)}
            <button class="block" class:ritual={item.ritual} style:--c={colour(item)}
              style:left="calc(48px + {col} * (100% - 48px) / 7 + 2px)" style:top="{top(item.time!)}px" style:height="{Math.min(item.ritual ? 24 : HOUR - 3, 16 * HOUR - top(item.time!))}px"
              onclick={() => ctx.open('journal', 'day', day)}>
              <b>{item.time}</b><span>{item.title}</span>
            </button>
          {/each}
        {/each}
      </div>
      <p class="foot"><span>Click a day to open it · Esc closes</span><button class="switch static" onclick={() => (hours = false)}>‹ Back to the list</button></p>
    </div>
  </CalendarFrame>
{/if}

<style>
  /* List columns (small panel). */
  .columns { display: grid; grid-template-columns: repeat(7, 1fr); height: calc(100% - 28px); padding-top: 8px; overflow: hidden; }
  .col { display: flex; flex-direction: column; gap: 4px; padding: 0 4px 6px; overflow: hidden; border-radius: 10px; min-width: 0; }
  .col.today { background: var(--accent-sky-soft); }
  .head { display: flex; align-items: center; justify-content: space-between; height: 30px; padding: 0 2px 0 4px; border: none; background: none; cursor: pointer; font: 600 11px var(--font-text); color: var(--ink-secondary); }
  .today .head, .head.today { color: var(--accent-sky-deep); }
  .date { position: relative; width: 26px; height: 26px; display: grid; place-items: center; }
  .date i { position: absolute; inset: 4px; transform: rotate(45deg); border: 1px solid var(--line-default); background: var(--bg-surface); border-radius: 3px; }
  .date span { position: relative; font: 700 11px var(--font-text); color: var(--ink-primary); }
  .today .date i, .head.today .date i { background: var(--accent-sky); border-color: var(--accent-sky); }
  .today .date span, .head.today .date span { color: var(--ink-on-fill); }
  .card { position: relative; flex: none; display: grid; gap: 0; padding: 3px 6px 3px 10px; border: 1px solid var(--line-soft); border-radius: 8px; background: var(--bg-surface); cursor: pointer; text-align: left; }
  .card::before { content: ''; position: absolute; left: 3px; top: 7px; bottom: 7px; width: 3px; border-radius: 2px; background: var(--c); }
  .card.ritual { background: var(--ritual-soft); border-color: var(--ritual-purple); }
  .t { font: 700 11px var(--font-text); color: var(--accent-sky-deep); }
  .ritual .t, .ritual .n { color: var(--ritual-deep); }
  .n { font: 500 12px/1.3 var(--font-text); color: var(--ink-primary); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .free { padding: 4px; font: 500 12px var(--font-text); color: var(--ink-placeholder); }
  .more { align-self: flex-start; padding: 0 4px; border: none; background: none; cursor: pointer; font: 600 11px var(--font-text); color: var(--accent-sky-deep); }
  .switch { position: absolute; right: 0; bottom: 8px; padding: 0; border: none; background: none; cursor: pointer; font: 600 12px var(--font-text); color: var(--accent-sky-deep); }
  .switch.static { position: static; }

  /* Hours grid (tall panel). */
  .grid { display: flex; flex-direction: column; height: 100%; padding-top: 8px; }
  .heads, .todos { display: grid; grid-template-columns: 48px repeat(7, 1fr); }
  .heads .head { justify-content: center; gap: 6px; flex-direction: column; height: 52px; }
  .todo { margin: 2px 2px 6px; padding: 0 6px; height: 18px; border-radius: 5px; background: color-mix(in srgb, var(--c, transparent) 12%, transparent); font: 600 10px/18px var(--font-text); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .todo:empty { background: none; }
  .hours { position: relative; flex: none; margin-top: 8px; }
  .hour { position: absolute; left: 0; right: 0; height: 1px; background: var(--journal-divider); }
  .hour b { position: absolute; left: 0; top: -7px; font: 500 10px var(--font-text); color: var(--ink-secondary); }
  .today-col { position: absolute; top: 0; bottom: 0; width: calc((100% - 48px) / 7); border-radius: 8px; background: rgb(228 247 253 / 0.7); }
  .block { position: absolute; z-index: 1; width: calc((100% - 48px) / 7 - 4px); display: grid; align-content: start; padding: 2px 4px 2px 8px; border: none; border-radius: 6px; background: color-mix(in srgb, var(--c) 14%, transparent); cursor: pointer; text-align: left; overflow: hidden; }
  .block::before { content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 3px; border-radius: 2px; background: var(--c); }
  .block.ritual { background: var(--ritual-soft); grid-auto-flow: column; justify-content: start; gap: 4px; align-items: center; }
  .block b { font: 700 10px var(--font-text); color: var(--ink-primary); }
  .block span { font: 600 10px/1.2 var(--font-text); color: var(--ink-primary); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .block.ritual b, .block.ritual span { color: var(--ritual-deep); }
  .now { position: absolute; width: calc((100% - 48px) / 7); height: 2px; background: var(--accent-sky); z-index: 1; }
  .now i { position: absolute; left: -4px; top: -3px; width: 8px; height: 8px; transform: rotate(45deg); background: var(--accent-sky); border-radius: 1.5px; }
  .foot { display: flex; justify-content: space-between; margin: auto 0 14px; font: 500 11px var(--font-text); color: var(--ink-secondary); }
</style>
