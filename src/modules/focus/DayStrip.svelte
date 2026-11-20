<script lang="ts">
  import { showTime } from '../../core/rules/showtime.svelte';
  import Mark from '../../ui/Mark.svelte';
  // Today's focus (Figma 131–133): a 08–24 strip with each session as a sky
  // block and the now line, then the sessions as lines (time, task, minutes,
  // tag). The running one shows "now".
  import type { PageContext } from '../../core/modules';
  import Tag from '../../ui/Tag.svelte';
  import { type Session } from './stats';

  let { ctx, sessions, rows = 4 }: { ctx: PageContext; sessions: Session[]; rows?: number } = $props();

  const FROM = 8 * 60;
  const SPAN = 16 * 60;
  const x = (m: number) => `${Math.max(0, Math.min(100, ((m - FROM) / SPAN) * 100))}%`;
  const hm = (m: number) => showTime(`${String(Math.floor(m / 60)).padStart(2, '0')}.${String(m % 60).padStart(2, '0')}`);
  const nowM = $derived(ctx.now.getHours() * 60 + ctx.now.getMinutes());
  const running = $derived(ctx.focus.state.phase === 'running' || ctx.focus.state.phase === 'paused');
  const since = $derived(running ? new Date(ctx.focus.state.since) : null);
  const live = $derived(since ? since.getHours() * 60 + since.getMinutes() : 0);
</script>

<div class="strip">
  {#each sessions as s}<i class="block" style:left={x(s.from)} style:width="calc({x(s.to)} - {x(s.from)})"></i>{/each}
  {#if running}<i class="block live" style:left={x(live)} style:width="calc({x(nowM)} - {x(live)})"></i>{/if}
  <i class="now" style:left={x(nowM)}></i>
</div>
<p class="scale">{#each [8, 12, 16, 20, 24] as h}<span>{String(h).padStart(2, '0')}</span>{/each}</p>

<div class="rows">
  {#if running && ctx.focus.state.task}
    <p class="row"><span class="t">{hm(live)}–</span><span class="sign"><Mark mark="focus" size={12} /></span><span class="task">{ctx.focus.state.task.text}</span><b class="nowtxt">now</b>{#if ctx.focus.state.task.tag}<Tag tag={ctx.focus.state.task.tag} faint />{/if}</p>
  {/if}
  {#each sessions.slice(-(running ? rows - 1 : rows)).reverse() as s}
    <p class="row">
      <span class="t">{hm(s.from)}–{hm(s.to)}</span><span class="sign"><Mark mark="focus" size={12} /></span>
      <span class="task">{s.task ?? 'No task'}</span><b>{s.minutes} min</b>{#if s.tag}<Tag tag={s.tag} faint />{/if}
    </p>
  {/each}
  {#if !sessions.length && !running}<p class="empty">No focus yet today.</p>{/if}
</div>

<style>
  .strip { position: relative; height: 28px; border-radius: 8px; background: var(--surface-muted); }
  .block { position: absolute; top: 4px; height: 20px; min-width: 4px; border-radius: 5px; background: var(--action); }
  .block.live { background: var(--bar); }
  .now { position: absolute; top: -4px; width: 2px; height: 36px; background: var(--action-strong); border-radius: 1px; }
  .scale { display: flex; justify-content: space-between; margin: 4px 0 10px; font: 600 12px var(--font-text); color: var(--ink-placeholder); }
  .rows { display: grid; gap: 6px; }
  .row { display: flex; align-items: center; gap: 10px; margin: 0; min-height: 28px; font: 600 14px var(--font-text); }
  .t { width: 150px; flex: none; white-space: nowrap; font: 600 13px var(--font-text); color: var(--ink-secondary); }
  .sign { display: grid; place-items: center; width: 24px; height: 24px; flex: none; border-radius: 50%; background: var(--ritual-soft); color: var(--ritual-purple); font: 900 12px var(--font-text); }
  .task { flex: 1; min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; color: var(--ink-primary); }
  b { font: 700 12px var(--font-text); color: var(--ritual-deep); }
  b.nowtxt { color: var(--action-strong); }
  .empty { margin: 4px 0; font: 500 13px var(--font-text); color: var(--ink-placeholder); }
</style>
