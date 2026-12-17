<script lang="ts">
  import { showTime } from '../../core/rules/showtime.svelte';
  // A week as seven columns (Figma 122): a band with the day name and its
  // diamond date (✓ closed, today white on sky), then the day's things as
  // small cards: the time (or "to do"), the title (up to two lines), a bar in
  // the tag's colour. Today's column is sky, with the "now" line.
  import type { PageContext } from '../../core/modules';
  import { dateOf } from '../../core/rules/time';
  import DateMark from './DateMark.svelte';
  import { pointOutside } from './outside/write';
  import type { CalendarItem, DayInfo } from './items';

  let { ctx, dates, days, onopen }: { ctx: PageContext; dates: string[]; days: Record<string, DayInfo>; onopen: (date: string) => void } = $props();

  const NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const colour = (item: CalendarItem) => (item.ritual ? 'var(--ritual-purple)' : (ctx.tags.find((t) => t.key === item.tag)?.color ?? 'var(--ink-secondary)'));
  const now = $derived(`${String(ctx.now.getHours()).padStart(2, '0')}.${String(ctx.now.getMinutes()).padStart(2, '0')}`);
  // Today's things before the now line, the rest after it.
  const split = (list: CalendarItem[]) => list.findIndex((i) => i.time && i.time > now);
</script>

<div class="week" role="grid" aria-label="Week">
  {#each dates as date, i (date)}
    {@const list = days[date]?.items ?? []}
    {@const today = date === ctx.today}
    {@const cut = today ? split(list) : -1}
    <div class="col" class:today class:weekend={i >= 5}>
      <button class="band" onclick={() => onopen(date)} title="Open {dateOf(date).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric' })}">
        <span class:sun={i === 6}>{NAMES[i]}</span>
        {#if today}<span class="todaymark">{Number(date.slice(8))}</span>{:else}<DateMark num={Number(date.slice(8))} size={28} closed={days[date]?.closed} dim={date < ctx.today} />{/if}
      </button>
      <div class="cards">
        {#each list as item, n (item.title + (item.time ?? '') + n)}
          {#if today && n === cut}<p class="now">now {now}</p>{/if}
          <button class="card" class:ritual={item.ritual} class:outside={!!item.outside} class:free={item.outside?.free} style:--c={item.outside?.colour ?? colour(item)} onclick={() => onopen(date)} oncontextmenu={() => pointOutside(item)}
            title={item.outside ? `${item.title} · ${item.outside.name}${item.place ? ` · ${item.place}` : ''}` : undefined}>
            <span class="t" class:todo={!item.time}>{#if item.outside}<i class="om">{item.outside.mark}</i>{/if}{item.time ? showTime(item.time) : item.outside ? 'all day' : 'to do'}</span>
            <span class="n">{item.title}</span>
          </button>
        {:else}
          <span class="free" aria-label="free"></span>
        {/each}
        {#if today && (cut === -1) && list.length}<p class="now">now {now}</p>{/if}
      </div>
    </div>
  {/each}
</div>

<style>
  .week { display: grid; grid-template-columns: repeat(7, 1fr); height: 100%; border: 1px solid var(--line-soft); border-radius: 12px; overflow: hidden; background: var(--bg-surface); }
  .col { display: flex; flex-direction: column; min-width: 0; border-left: 1px solid var(--line-soft); }
  .col:first-child { border-left: none; }
  .col.weekend { background: var(--day-weekend); }
  .col.today { background: var(--accent-sky-soft); }
  .band { flex: none; display: flex; align-items: center; justify-content: space-between; height: 50px; padding: 0 8px 0 12px; border: none; border-bottom: 1px solid var(--line-soft); background: var(--day-head); cursor: pointer; font: 800 var(--type-label) var(--font-text); color: var(--ink-secondary); }
  .weekend .band { background: var(--day-weekend-head); }
  .today .band { background: var(--accent-sky); color: var(--ink-on-fill); }
  .band .sun { color: var(--ink-secondary); } /* red only means late (R4c 8); the weekend tint marks Sunday */
  /* Today's date: a white diamond on the sky band. */
  .todaymark { display: grid; place-items: center; width: 32px; height: 32px; clip-path: polygon(50% 0, 100% 50%, 50% 100%, 0 50%); background: var(--bg-surface); font: 800 var(--type-label) var(--font-text); color: var(--accent-sky-deep); }
  .cards { flex: 1; min-height: 0; overflow: auto; display: flex; flex-direction: column; gap: 6px; padding: 8px 6px; scrollbar-width: none; }
  .card { position: relative; display: grid; gap: 1px; padding: 6px 8px 6px 11px; border: 1px solid var(--line-soft); border-radius: 8px; background: var(--bg-surface); cursor: pointer; text-align: left; font: inherit; color: inherit; }
  .card::before { content: ''; position: absolute; left: 0; top: 6px; bottom: 6px; width: 3px; border-radius: 2px; background: var(--c); }
  .card:hover { border-color: var(--accent-sky); }
  .card.ritual { background: var(--ritual-soft); border-color: var(--ritual-200); }
  /* Outside calendars (R12 D10): hollow, outlined in the calendar's colour, its letter by the time. */
  .card.outside { background: transparent; border: 1.5px solid color-mix(in srgb, color-mix(in srgb, var(--c), var(--text-strong) var(--tag-lift)) 70%, transparent); padding-left: 8px; }
  .card.outside::before { display: none; }
  .card.outside .t { color: var(--ink-secondary); }
  .card.free { border-style: dashed; }
  .om { display: inline-block; margin-right: 5px; font-style: normal; color: color-mix(in srgb, var(--c), var(--text-strong) var(--tag-lift)); }
  .t { font: 800 var(--type-label) var(--font-text); color: var(--accent-sky-deep); }
  .t.todo { color: var(--ink-placeholder); }
  .ritual .t, .ritual .n { color: var(--ritual-deep); }
  .n { font: 600 var(--type-label)/1.3 var(--font-text); color: var(--ink-primary); display: -webkit-box; -webkit-line-clamp: 2; line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
  .free { margin: 2px 6px; font: 600 var(--type-label) var(--font-text); color: var(--ink-placeholder); }
  .now { margin: 0; padding-top: 4px; border-top: 2px solid var(--accent-sky); font: 800 var(--type-label) var(--font-text); color: var(--accent-sky-deep); }
</style>
