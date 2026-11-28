<script lang="ts">
  // The Timeline page (decided 28 Nov, option C): what's still to come at its real time, then the "now"
  // bar, then the day so far as a compact log, newest first, grouped by part of the day. Lines written
  // under a line stay under it. A time shows once per run of lines written in the same minute; written
  // times are lighter than the times things happen.
  import { showTime } from '../../../core/rules/showtime.svelte';
  import Mark from '../../../ui/Mark.svelte';
  import Tag from '../../../ui/Tag.svelte';
  import TimelineList from './TimelineList.svelte';
  import type { StoryGroup, TimelineItem } from './timeline';

  let { coming, groups, now, today = true }: { coming: TimelineItem[]; groups: StoryGroup[]; now: string; today?: boolean } = $props();
  const mark = (e: { mark: string; state: string }) => (e.mark === 'task' ? (e.state === 'moved' ? 'moved' : 'done') : e.mark) as 'event' | 'note' | 'mood' | 'done' | 'moved';
</script>

{#if today}
  <h3 class="label">Still to come</h3>
  {#if coming.length}<TimelineList items={coming} />{:else}<p class="empty">Nothing timed for the rest of today.</p>{/if}
  <div class="now"><span class="t">{showTime(now)}</span><i></i><span class="bar"></span><span class="word">now · so far today</span></div>
{/if}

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
  li { display: flex; align-items: center; gap: 12px; min-height: 28px; padding-right: 8px; font: 500 15px/1.3 var(--font-text); color: var(--ink-primary); }
  .time { width: 62px; flex: none; text-align: right; font: 600 12px var(--font-text); color: var(--ink-secondary); font-variant-numeric: tabular-nums; white-space: nowrap; }
  .time.written { color: var(--ink-placeholder); font-weight: 500; }
  .glyph { width: 12px; flex: none; display: grid; place-items: center; color: var(--ink-secondary); }
  .done .glyph { color: var(--done-text); }
  .text { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .done .text { color: var(--done-text); }
  .moved .text { color: var(--ink-secondary); }
  .mood .text { color: var(--journal-mood); }
  .aside { color: var(--ink-placeholder); font-size: 13px; }
  .child { min-height: 24px; font-size: 14px; color: var(--ink-secondary); }
  .child .glyph { margin-left: 20px; }
  .child.mood .text { color: var(--journal-mood); }
</style>
