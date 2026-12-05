<script lang="ts">
  // The Timeline page: the day so far as a compact log in time order, grouped by part of the day, then the
  // "now" bar, then what's still to come at its real time (flipped 29 Nov, like the Month's record). Lines written
  // under a line stay under it. A time shows once per run of lines written in the same minute; written
  // times are lighter than the times things happen.
  import { showTime } from '../../../core/rules/showtime.svelte';
  import Mark from '../../../ui/Mark.svelte';
  import Tag from '../../../ui/Tag.svelte';
  import TimelineList from './TimelineList.svelte';
  import type { StoryGroup, TimelineItem } from './timeline';
  import type { Entry } from '../../../core/model';

  let { coming, groups, now, today = true, anytime = [], detail = false }: {
    coming: TimelineItem[]; groups: StoryGroup[]; now: string; today?: boolean;
    /** Open tasks without a time, listed under Still to come (the panel; the full page has them on its right page). */
    anytime?: Entry[];
    /** The full page: ranges, lengths, and the lines under a line. */
    detail?: boolean;
  } = $props();
  let nowBar = $state<HTMLElement>();
  /** Brings "now" into view in the list's scroller (on opening, and from the Now button). */
  export function scrollToNow(smooth = true) {
    const box = nowBar?.closest('.scroller') as HTMLElement | null;
    if (!box || !nowBar) return;
    const top = nowBar.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop;
    box.scrollTo({ top: Math.max(0, top - box.clientHeight * 0.45), behavior: smooth ? 'smooth' : 'auto' });
  }
  let placed = false;
  $effect(() => {
    if (nowBar && !placed) { placed = true; requestAnimationFrame(() => scrollToNow(false)); }
  });
  // An open task with a When sits here too once its time has passed (1.6.0): it keeps its open mark.
  const mark = (e: { mark: string; state: string }) => (e.mark === 'task' ? (e.state === 'moved' ? 'moved' : e.state === 'open' ? 'task' : 'done') : e.mark) as 'event' | 'note' | 'mood' | 'done' | 'moved' | 'task';
</script>

{#each groups as group (group.name)}
  <h3 class="label part">{group.name}</h3>
  <ol class="log">
    {#each group.lines as line (line.entry.id)}
      <li class={mark(line.entry)} class:cancelled={line.entry.state === 'cancelled'}>
        <span class="time" class:written={line.at === 'written'}>{line.time ? showTime(line.time) : ''}</span>
        <span class="glyph"><Mark mark={mark(line.entry)} size={12} /></span>
        <span class="text">{line.entry.text}{#if line.entry.state === 'moved' && line.entry.link}<span class="aside"> → {line.entry.link}</span>{/if}</span>
        {#if line.entry.tag && line.entry.tag !== 'me'}<Tag tag={line.entry.tag} faint />{/if}
      </li>
      {#each line.children as child (child.id)}
        <li class="child {child.mark}">
          <span class="time"></span>
          <span class="glyph"><Mark mark={child.mark === 'task' ? (child.state === 'done' ? 'done' : 'task') : child.mark} size={11} /></span>
          <span class="text">{child.text}</span>
        </li>
      {/each}
    {/each}
  </ol>
{:else}
  {#if !today}<p class="empty">Nothing written that day.</p>{:else}<p class="empty">Nothing written yet today.</p>{/if}
{/each}

{#if today}
  <div class="now" bind:this={nowBar}><span class="t">{showTime(now)}</span><i></i><span class="bar"></span><span class="word">now</span></div>
  <h3 class="label part">Still to come</h3>
  {#if coming.length}<TimelineList items={coming} {detail} />{:else if !anytime.length}<p class="empty">Nothing timed for the rest of today.</p>{/if}
  {#if anytime.length}
    <ol class="log anytime">
      {#each anytime as entry, i (entry.id)}
        <li>
          <span class="time">{i === 0 ? 'Anytime' : ''}</span>
          <span class="glyph">{#if entry.top}<span class="rank">{entry.rank ?? i + 1}</span>{:else}<Mark mark="task" size={12} />{/if}</span>
          <span class="text">{entry.text}</span>
          {#if entry.tag && entry.tag !== 'me'}<Tag tag={entry.tag} faint />{/if}
        </li>
      {/each}
    </ol>
  {/if}
{/if}

<style>
  .label { margin: 4px 0 6px; font: 700 12px var(--font-text); color: var(--ink-secondary); }
  .part { margin-top: 12px; }
  .empty { margin: 4px 0 8px 74px; font: 500 14px var(--font-text); color: var(--ink-secondary); }
  .now { display: flex; align-items: center; gap: 12px; margin: 12px 0 4px; }
  .now .t { width: 62px; flex: none; text-align: right; font: 700 12px var(--font-text); color: var(--accent-sky-deep); font-variant-numeric: tabular-nums; }
  .now i { width: 10px; height: 10px; flex: none; transform: rotate(45deg); border-radius: 1.5px; background: var(--accent-sky); margin: 0 1px; }
  .now .bar { flex: 1; height: 1.5px; background: var(--accent-sky); }
  .now .word { font: 700 12px var(--font-text); color: var(--accent-sky-deep); }
  .log { margin: 0; padding: 0; list-style: none; display: grid; gap: 2px; }
  li { display: flex; align-items: flex-start; gap: 12px; min-height: 28px; padding-top: 4px; padding-bottom: 4px; padding-right: 8px; font: 500 15px/1.3 var(--font-text); color: var(--ink-primary); }
  .time { width: 62px; flex: none; text-align: right; font: 600 12px var(--font-text); color: var(--ink-secondary); font-variant-numeric: tabular-nums; white-space: nowrap; }
  .time.written { color: var(--ink-placeholder); font-weight: 500; }
  .glyph { width: 12px; flex: none; display: grid; place-items: center; color: var(--ink-secondary); }
  .done .glyph { color: var(--done-text); }
  /* Long lines wrap (report 29 Nov 00.51), the time and the sign stay on the first line. */
  .text { flex: 1; min-width: 0; overflow-wrap: anywhere; }
  .time, .glyph { padding-top: 2px; }
  .done .text { color: var(--done-text); }
  .moved .text { color: var(--ink-secondary); }
  .mood .text { color: var(--journal-mood); }
  .aside { color: var(--ink-placeholder); font-size: 13px; }
  .child { min-height: 24px; font-size: 14px; color: var(--ink-secondary); }
  .child .glyph { margin-left: 20px; }
  .anytime { margin-top: 2px; }
  .anytime .time { color: var(--ink-secondary); font-weight: 600; }
  .rank { position: relative; width: 16px; height: 16px; display: grid; place-items: center; font: 700 12px var(--font-text); color: var(--ink-on-fill); z-index: 0; }
  .rank::before { content: ''; position: absolute; inset: 2px; transform: rotate(45deg); background: var(--accent-sky); border-radius: 2px; z-index: -1; }
  .child.mood .text { color: var(--journal-mood); }
</style>
