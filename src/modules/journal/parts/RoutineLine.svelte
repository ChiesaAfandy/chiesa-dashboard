<script lang="ts">
  // One reminder or habit on the Routines page (R9 §11): its name, for a reminder today's times as dots
  // (filled = ticked), its rhythm, for a habit how the week goes ("3 of 4", "missed Tue"), and the visible
  // Edit and Pause buttons (Start again when resting). Edit opens the name, rhythm, times and Archive.
  import type { Entry } from '../../../core/model';
  import type { PageContext } from '../../../core/modules';
  import { shortDate } from '../../../core/rules/time';
  import { isDue, isOnTrack, missedDays, rhythmLabel, slotId, splitRhythm, weekCount } from '../rules/routines';
  import { tickState, tickedIn } from '../lists';
  import RhythmPicker from './RhythmPicker.svelte';
  import RepeatBuilder from './RepeatBuilder.svelte';
  import { isRepeat, nextDates, parseRepeat, repeatLabel } from '../rules/repeat';
  import { dateOf } from '../../../core/rules/time';
  import TimesPicker from './TimesPicker.svelte';

  let { routine, ctx, resting = false, editing, onedit }: { routine: Entry; ctx: PageContext; resting?: boolean; editing: boolean; onedit: (on: boolean) => void } = $props();

  const repeat = $derived(isRepeat(routine.rhythm));
  const rep = $derived(repeat ? parseRepeat(routine.rhythm!, ctx.today) : null);
  const parts = $derived(splitRhythm(repeat ? 'daily' : routine.rhythm));
  const reminder = $derived(parts.reminder);
  const ticked = (d: string) => tickedIn(ctx.day(d), routine.id!);
  const status = $derived.by(() => {
    if (rep) {
      if (resting) return null;
      const n = nextDates(rep, ctx.today, 1)[0];
      if (!n) return { text: 'ended', tone: '' };
      const when = n.date ? `next ${dateOf(n.date).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}` : `${dateOf(`${n.month}-01`).toLocaleDateString('en-GB', { month: 'long' })}, any day`;
      return { text: rep.ahead ? `${when} · heads-up ${rep.ahead === 7 ? '1 week' : rep.ahead === 1 ? '1 day' : `${rep.ahead} days`}` : when, tone: '' };
    }
    if (resting || reminder || parts.rhythm.kind === 'whenever') return null;
    const missed = missedDays(parts.rhythm, ctx.today, (d) => tickState(ctx.day(d), routine.id!));
    if (missed.length) return { text: `missed ${shortDate(missed[0])}`, tone: 'warn' };
    const count = weekCount(parts.rhythm, ctx.today, ticked);
    if (!count) return null;
    const on = isOnTrack(parts.rhythm, ctx.today, ticked);
    return { text: `${count.done} of ${count.target}${on ? ' · on track' : ' · behind'}`, tone: on ? 'ok' : 'warn' };
  });
  const dueToday = $derived(isDue(parts.rhythm, ctx.today, () => false));
  const label = $derived(rep ? repeatLabel(rep) : rhythmLabel(parts.rhythm).replace('Every day', 'every day').replace('Whenever', 'whenever'));

  let name = $state('');
  $effect(() => { if (editing) name = routine.text; });
  function save() {
    onedit(false);
    if (name.trim() && name.trim() !== routine.text) void ctx.run('entry.edit', { date: 'routines', id: routine.id, text: name });
  }
</script>

{#if editing}
  <div class="edit">
    <!-- svelte-ignore a11y_autofocus -->
    <input bind:value={name} autofocus aria-label="Name" onkeydown={(e) => { if (e.key === 'Enter') save(); if (e.key === 'Escape') { e.stopPropagation(); onedit(false); } }} />
    {#if repeat}
      <RepeatBuilder value={routine.rhythm!} today={ctx.today} onchange={(v) => ctx.run('routine.setRhythm', { id: routine.id, rhythm: v })} />
    {:else}
      <RhythmPicker value={parts.base} onchange={(v) => ctx.run('routine.setRhythm', { id: routine.id, rhythm: v })} />
    {/if}
    {#if reminder}<TimesPicker times={parts.times} onchange={(times) => ctx.run('routine.setTimes', { id: routine.id, times })} />{/if}
    <div class="buttons">
      <button class="main" onclick={save}>Done</button>
      <button onclick={() => { onedit(false); void ctx.run('entry.archive', { date: 'routines', id: routine.id }); }}>Archive</button>
    </div>
  </div>
{:else}
  <div class="row" class:resting data-row role="listitem">
    <span class="sign" class:round={reminder}></span>
    <span class="name">{routine.text}{#if rep && status}<small>{status.text}</small>{/if}</span>
    {#if reminder && !resting && dueToday && parts.times.length}
      <span class="slots">{#each parts.times as t (t)}<span class="slot" class:on={tickedIn(ctx.day(ctx.today), slotId(routine.id!, t))}>{t}<i></i></span>{/each}</span>
    {:else if reminder && parts.times.length}
      <span class="slots">{#each parts.times as t (t)}<span class="slot">{t}</span>{/each}</span>
    {/if}
    {#if status && !rep}<span class="status {status.tone}">{status.text}</span>{/if}
    <span class="rhythm">{label}</span>
    {#if resting}
      <button class="key" onclick={() => ctx.run('routine.pause', { id: routine.id })}>Start again</button>
    {:else}
      <button class="key" onclick={() => onedit(true)}>Edit</button>
      <button class="key" onclick={() => ctx.run('routine.pause', { id: routine.id })}>Pause</button>
    {/if}
  </div>
{/if}

<style>
  .row { display: flex; align-items: center; gap: 10px; min-height: 40px; padding: 2px 4px; border-radius: var(--radius-row); }
  .row.resting .name { color: var(--ink-secondary); }
  .sign { flex: none; width: 9px; height: 9px; margin: 0 4px; transform: rotate(45deg); border: 1.5px solid var(--ink-primary); border-radius: 1.5px; }
  .sign.round { transform: none; width: 10px; height: 10px; border-radius: 50%; }
  .name { flex: 1; min-width: 0; font: 500 16px/1.3 var(--font-text); color: var(--ink-primary); overflow-wrap: anywhere; }
  .slots { flex: none; display: flex; gap: 8px; }
  .slot { display: inline-flex; align-items: center; gap: 4px; font: 600 12px var(--font-text); color: var(--ink-secondary); }
  .slot i { width: 10px; height: 10px; border-radius: 50%; border: 1.5px solid var(--line-default); }
  .slot.on i { background: var(--accent-sky); border-color: var(--accent-sky); }
  .rhythm { flex: none; font: 600 12px var(--font-text); color: var(--accent-sky-deep); white-space: nowrap; }
  .status { flex: none; font: 600 12px var(--font-text); color: var(--ink-secondary); white-space: nowrap; }
  .status.ok { color: var(--done-text); }
  .status.warn { color: var(--signal-red); }
  .key { flex: none; height: 32px; padding: 0 8px; border: 1px solid var(--line-default); border-radius: var(--radius-chip); background: var(--bg-surface); cursor: pointer; font: 700 12px var(--font-text); color: var(--ink-secondary); }
  .key:hover { border-color: var(--accent-sky); color: var(--accent-sky-deep); }
  .edit { display: grid; gap: 8px; padding: 8px 10px; border: 1px solid var(--accent-sky); border-radius: var(--radius-row); }
  .edit input { height: 32px; padding: 0 8px; border: 1px solid var(--line-default); border-radius: var(--radius-chip); background: var(--bg-surface); color: var(--ink-primary); font: 500 16px var(--font-text); }
  .buttons { display: flex; gap: 6px; }
  .buttons button { height: 32px; padding: 0 10px; border: 1px solid var(--line-default); border-radius: var(--radius-chip); background: var(--bg-surface); cursor: pointer; font: 700 12px var(--font-text); color: var(--ink-secondary); }
  .buttons button.main { border-color: var(--accent-sky); color: var(--accent-sky-deep); }
  .name small { display: block; font: 600 12px/1.4 var(--font-text); color: var(--ink-secondary); }
</style>
