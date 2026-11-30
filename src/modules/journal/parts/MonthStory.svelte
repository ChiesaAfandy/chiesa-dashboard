<script lang="ts">
  // The month as a record (R9 §8, mock 29 Nov "time order"): every day 1 → last with a label per
  // week, the lines put on the month under their day, and the routines done that day. Same rows as
  // the Timeline (time column, sign, words, tag). The page opens with today in view; "today" sits
  // above today's row like the Timeline's "now". Clicking a day selects it: its own add line opens
  // under it, with "Open the day" and, on each line, "Take off".
  import type { Snippet } from 'svelte';
  import Icon from '../../../ui/Icon.svelte';
  import Mark from '../../../ui/Mark.svelte';
  import Tag from '../../../ui/Tag.svelte';
  import type { Entry } from '../../../core/model';
  import type { MonthWeek } from './monthStory';
  import type { WeekReview } from './weekLook';
  import Popover from '../../../kit/Popover.svelte';

  let { weeks, selected, onselect, onopen, onunpick, add, review }: {
    weeks: MonthWeek[];
    selected?: string;
    onselect: (date: string) => void;
    onopen: (date: string) => void;
    onunpick: (date: string, id: string) => void;
    /** The add line under the selected day. */
    add: Snippet<[string]>;
    /** A closed week's review (Close the week, 1.3.0), shown from its label. */
    review?: (week: string) => WeekReview | undefined;
  } = $props();
  let reading = $state<string | null>(null);

  const mark = (e: Entry) => (e.mark === 'task' ? (e.state === 'done' ? 'done' : e.state === 'moved' ? 'moved' : 'task') : e.mark) as 'task' | 'event' | 'note' | 'mood' | 'done' | 'moved';

  let todayBar = $state<HTMLElement>();
  /** Today in view in the list's scroller (on opening, and from the Today button). */
  export function scrollToToday(smooth = true) {
    const box = todayBar?.closest('.scroller') as HTMLElement | null;
    if (!box || !todayBar) return;
    const top = todayBar.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop;
    box.scrollTo({ top: Math.max(0, top - box.clientHeight * 0.55), behavior: smooth ? 'smooth' : 'auto' });
  }
  let placed = false;
  $effect(() => {
    if (todayBar && !placed) { placed = true; requestAnimationFrame(() => scrollToToday(false)); }
  });
</script>

{#each weeks as week (week.label)}
  {@const r = review?.(week.id)}
  <h3 class="label">{week.label}{#if r?.closed}<span class="closed">· closed</span>
    <span class="anchor"><button class="small review" aria-expanded={reading === week.id} onclick={() => (reading = reading === week.id ? null : week.id)}>Open the review</button>
      {#if reading === week.id}
        <Popover title="Week {Number(week.id.slice(6))} · {week.label}" width={380} onclose={() => (reading = null)}>
          {#each [['Toward', r.toward], ['Away', r.away], ['Targets', r.targets], ['Next week', r.next]] as [name, lines] (name)}
            {#if (lines as string[]).length}
              <p class="rh">{name}</p>
              {#each lines as string[] as text, i (i)}<p class="rl">{text}</p>{/each}
            {/if}
          {/each}
        </Popover>
      {/if}
    </span>{/if}</h3>
  {#each week.days as day (day.date)}
    {#if day.today}
      <div class="now" bind:this={todayBar}><span class="t"></span><i></i><span class="bar"></span><span class="word">today</span></div>
    {/if}
    <div class="day" class:today={day.today} class:picked={selected === day.date} class:blank={!day.lines.length}>
      <button class="hit" aria-label="Pick {day.label}" aria-pressed={selected === day.date} onclick={() => onselect(day.date)}></button>
      {#if day.lines.length}
        {#each day.lines as line, i (line.id)}
          <div class="line {mark(line)}" class:cancelled={line.state === 'cancelled'}>
            <span class="time">{#if i === 0 && day.mood}<i class="md" style:--c="var(--mood-{day.mood})" title={day.mood}></i>{/if}{i === 0 ? day.label : ''}</span>
            <span class="glyph"><Mark mark={mark(line)} size={12} /></span>
            <span class="text">{line.text}</span>
            {#if line.tag && line.tag !== 'me'}<Tag tag={line.tag} faint />{/if}
            {#if selected === day.date}
              <button class="small" onclick={() => onunpick(day.date, line.id!)}><Icon name="x" size={12} weight="bold" />Take off</button>
            {:else if i === 0 && day.routines}
              <span class="count">{day.routines.done} of {day.routines.due} habits</span>
            {/if}
          </div>
        {/each}
      {:else}
        <div class="line">
          <span class="time">{#if day.mood}<i class="md" style:--c="var(--mood-{day.mood})" title={day.mood}></i>{/if}{day.label}</span>
          <span class="glyph"></span>
          <span class="text"></span>
          {#if day.routines && selected !== day.date}<span class="count">{day.routines.done} of {day.routines.due} habits</span>{/if}
        </div>
      {/if}
      {#if selected === day.date}
        <div class="under">
          {@render add(day.date)}
          <button class="small open" onclick={() => onopen(day.date)}>Open the day<Icon name="caret-right" size={12} weight="bold" /></button>
        </div>
      {/if}
    </div>
  {/each}
{/each}

<style>
  /* The same measures as the Timeline (DayStory): a 62px time column, a 12px sign, 15px words. */
  .label { margin: 12px 0 4px; font: 700 12px var(--font-text); color: var(--ink-secondary); }
  .label:first-child { margin-top: 2px; }
  .label { display: flex; align-items: center; gap: 0; }
  .closed { margin: 0 10px 0 4px; font-weight: 600; color: var(--ritual-deep); }
  .anchor { position: relative; }
  .small.review { color: var(--ritual-deep); }
  .rh { margin: 8px 4px 2px; font: 700 12px var(--font-text); color: var(--ritual-deep); }
  .rh:first-child { margin-top: 2px; }
  .rl { margin: 0 4px; padding: 3px 0; font: 500 14px var(--font-text); color: var(--ink-primary); }
  .now { display: flex; align-items: center; gap: 12px; margin: 8px 0 2px; }
  .now .t { width: 62px; flex: none; }
  .now i { width: 10px; height: 10px; flex: none; transform: rotate(45deg); border-radius: 1.5px; background: var(--accent-sky); margin: 0 1px; }
  .now .bar { flex: 1; height: 1.5px; background: var(--accent-sky); }
  .now .word { font: 700 12px var(--font-text); color: var(--accent-sky-deep); }
  .day { position: relative; border-radius: var(--radius-row); }
  .day.today { background: var(--accent-sky-soft); }
  .day.picked { box-shadow: inset 0 0 0 1.5px var(--accent-sky); }
  .hit { position: absolute; inset: 0; width: 100%; padding: 0; border: 0; background: none; border-radius: inherit; cursor: pointer; }
  .hit:hover { background: color-mix(in srgb, var(--accent-sky-soft) 60%, transparent); }
  .line { position: relative; display: flex; align-items: flex-start; gap: 12px; min-height: 28px; padding: 4px 8px 4px 0; font: 500 15px/1.3 var(--font-text); color: var(--ink-primary); pointer-events: none; }
  .line :global(button), .under { pointer-events: auto; }
  .time { width: 62px; flex: none; padding-top: 2px; text-align: right; font: 600 12px var(--font-text); color: var(--ink-secondary); white-space: nowrap; font-variant-numeric: tabular-nums; }
  .blank .time { color: var(--ink-placeholder); font-weight: 500; }
  .today .time { color: var(--accent-sky-deep); font-weight: 700; }
  .glyph { width: 12px; flex: none; padding-top: 2px; display: grid; place-items: center; color: var(--ink-secondary); }
  .done .glyph, .done .text { color: var(--done-text); }
  .moved .text { color: var(--ink-secondary); }
  .mood .text { color: var(--journal-mood); }
  .cancelled .text { color: var(--ink-placeholder); text-decoration: line-through; }
  .text { flex: 1; min-width: 0; overflow-wrap: anywhere; }
  .count { flex: none; margin-left: auto; padding-top: 2px; font: 500 12px var(--font-text); color: var(--ink-secondary); white-space: nowrap; }
  .today .count { color: var(--accent-sky-deep); }
  .under { position: relative; display: grid; gap: 6px; padding: 2px 8px 8px 24px; }
  .small { flex: none; display: inline-flex; align-items: center; gap: 4px; height: 32px; padding: 0 8px; border: 1px solid var(--line-default); border-radius: var(--radius-chip); background: var(--bg-surface); cursor: pointer; font: 700 12px var(--font-text); color: var(--ink-secondary); }
  .small:hover { border-color: var(--accent-sky); color: var(--accent-sky-deep); }
  .small.open { justify-self: start; color: var(--accent-sky-deep); }
  /* The day's mood (1.4.0): a small filled diamond before the date. */
  .md { display: inline-block; width: 8px; height: 8px; margin-right: 6px; transform: translateY(-1px) rotate(45deg); border-radius: 1.5px; background: var(--c); }
</style>
