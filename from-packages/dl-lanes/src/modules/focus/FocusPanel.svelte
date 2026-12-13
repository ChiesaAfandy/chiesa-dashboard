<script lang="ts">
  // Focus's panel (Figma 132): the usual panel over the left column. The
  // controls with the countdown, today's sessions, this week. The main clock
  // below keeps the timer.
  import type { PageProps } from '../../core/modules';
  import LevelBar from '../../ui/LevelBar.svelte';
  import DayStrip from './DayStrip.svelte';
  import FocusControls from './FocusControls.svelte';
  import { loadSessions, weekOf } from './load';
  import { duration, total, type Session } from './stats';
  import WeekBars from './WeekBars.svelte';

  let { ctx }: PageProps = $props();

  let sessions = $state<Session[]>([]);
  $effect(() => {
    void ctx.version;
    void ctx.focus.state.logged;
    void loadSessions(ctx, 2).then((all) => (sessions = all));
  });
  const today = $derived(sessions.filter((s) => s.day === ctx.today));
  const week = $derived(weekOf(ctx.today));
  const inWeek = $derived(sessions.filter((s) => week.includes(s.day)));
</script>

<section class="panel" data-hit aria-label="Focus">
  <div class="top">
    <LevelBar {ctx} level={2} module="focus" />
    <button class="close" onclick={() => ctx.close('focus')}>✕ Close <kbd>Esc</kbd></button>
  </div>
  <h2><span class="clock">◷</span> Focus <small>{today.length} of {ctx.prefs.shared.focus.goal} sessions today</small></h2>
  <div class="now"><FocusControls {ctx} onclose={() => ctx.close('focus')} /></div>
  <div class="split">
    <div>
      <p class="label">Today <b>{duration(total(today))}</b></p>
      <DayStrip {ctx} sessions={today} rows={4} />
    </div>
    <div>
      <p class="label">This week <b>{duration(total(inWeek))}</b></p>
      <WeekBars days={week} today={ctx.today} sessions={inWeek} height={90} />
    </div>
  </div>
  <p class="hint">Esc hides the panel; the timer keeps running in the clock</p>
</section>

<style>
  .panel { position: absolute; left: 72px; top: 24px; width: 760px; height: 776px; box-sizing: border-box; display: flex; flex-direction: column; padding: 0 24px 16px; background: var(--journal-paper); border: 1px solid var(--line-default); border-radius: var(--radius-glass); box-shadow: var(--shadow-panel); animation: rise var(--motion-base) ease-out; }
  .top { flex: none; display: flex; align-items: center; justify-content: space-between; height: 58px; border-bottom: 1px solid var(--journal-divider); }
  .close { height: 30px; padding: 0 6px 0 12px; border: 1px solid var(--line-default); border-radius: 15px; background: var(--bg-surface); cursor: pointer; font: 600 12px var(--font-text); color: var(--ink-primary); }
  kbd { margin-left: 6px; padding: 1px 6px; border-radius: 6px; background: var(--accent-sky-soft); font: 700 12px var(--font-text); color: var(--accent-sky-deep); }
  h2 { display: flex; align-items: baseline; gap: 10px; margin: 16px 0 12px; font: 500 24px var(--font-title); }
  .clock { font: 700 18px var(--font-text); }
  h2 small { font: 500 13px var(--font-text); color: var(--ink-secondary); }
  .now { padding: 14px 18px; background: var(--bg-surface); border: 1px solid var(--line-soft); border-radius: 14px; }
  .split { flex: 1; min-height: 0; display: grid; grid-template-columns: 1.3fr 1fr; gap: 28px; margin-top: 18px; padding-top: 16px; border-top: 1px solid var(--line-soft); overflow: hidden; }
  .label { display: flex; justify-content: space-between; margin: 0 0 10px; font: 800 12px var(--font-text); color: var(--ink-secondary); }
  .label b { color: var(--ritual-deep); }
  .hint { margin: 8px 0 0; font: 500 12px var(--font-text); color: var(--ink-placeholder); }
</style>
