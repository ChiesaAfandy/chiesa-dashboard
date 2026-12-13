<script lang="ts">
  // Focus's widget (Figma 129–130): a paper card under the Today card, opened
  // by the Focus diamond by the clock (or the clock while a timer runs, or the
  // next-up chip). Quick actions: start, the length, the task; while running
  // the task and Pause · Stop · +5 min (the time itself is on the main clock).
  import type { SlotProps } from '../../core/modules';
  import { SESSIONS } from '../../core/rules/focus';
  import FocusControls from './FocusControls.svelte';
  import { loadSessions } from './load';
  import { duration, total, type Session } from './stats';
  import { focusUi } from './state.svelte';

  let { ctx }: SlotProps = $props();

  const s = $derived(ctx.focus.state);
  let sessions = $state<Session[]>([]);
  $effect(() => {
    void ctx.version;
    void s.logged;
    void loadSessions(ctx, 1).then((all) => (sessions = all.filter((x) => x.day === ctx.today)));
  });
  // The day's goal (Settings → Focus): one diamond per session, filled as they are done.
  const goal = $derived(ctx.prefs.shared.focus.goal);
  const reached = $derived(sessions.length >= goal);
  const meta = $derived(
    s.phase === 'idle' ? `today ${duration(total(sessions))} · ${reached ? 'goal reached' : `${sessions.length} of ${goal} for today`}`
      : s.phase === 'break' ? `break · then session ${(s.session % SESSIONS) + 1} of ${SESSIONS}`
      : s.mode === 'pomodoro' ? `session ${s.session} of ${SESSIONS}` : s.mode === 'timer' ? 'timer' : 'stopwatch',
  );
  const close = () => (focusUi.open = false);
</script>

<!-- Like every Home card: clicking the card (not a control) opens the peek, the title the panel. -->
<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
<section class="card" data-hit aria-label="Focus"
  onclick={(event) => { if (!(event.target as HTMLElement).closest('button, input, select, textarea, label')) ctx.peek('focus'); }}>
  <header>
    <button class="tag" title="Open panel" onclick={() => ctx.open('focus', 'focus')}><span class="clock">◷</span>Focus</button>
    <span class="meta label-s">{meta}</span>
    <span class="dias" class:reached aria-label="{sessions.length} of {goal} sessions today" title="Daily goal: {goal} sessions (Settings → Focus)">
      {#each { length: Math.max(goal, sessions.length) } as _, i}<i class:full={i < sessions.length} class:now={i === sessions.length && s.phase === 'running'}></i>{/each}
    </span>
    <button class="x" onclick={close} aria-label="Close Focus" title="Close (the timer keeps running in the clock)">✕</button>
  </header>
  <FocusControls {ctx} onclose={close} bigTime={false} />
  <footer><button class="link" onclick={() => ctx.peek('focus')}>Peek ›</button></footer>
</section>

<style>
  .card { cursor: pointer; }
  .card { padding: 18px 24px 12px; background: var(--journal-paper); border: 1px solid var(--journal-border); border-radius: 14px; box-shadow: var(--shadow-card); animation: rise var(--motion-base) ease-out; }
  header { display: flex; align-items: center; gap: 12px; margin-bottom: 12px; }
  .tag { display: inline-flex; align-items: center; gap: 8px; padding: 5px 16px 5px 14px; color: var(--ink-on-fill); background: var(--ink-primary); border-radius: 6px 12px 6px 12px; box-shadow: 4px 6px 0 var(--accent-sky); font: 500 19px/1.35 var(--font-title); }
  .tag { border: none; cursor: pointer; }
  .tag:hover { box-shadow: 4px 6px 0 var(--accent-sky-deep); }
  .clock { font: 700 15px var(--font-text); }
  .meta { color: var(--ink-secondary); }
  .dias { display: flex; gap: 6px; margin-left: auto; }
  .dias i { width: 9px; height: 9px; transform: rotate(45deg); border: 1.3px solid var(--line-default); border-radius: 2px; background: var(--bg-surface); }
  .dias i.full { background: var(--accent-sky); border-color: var(--accent-sky); }
  .dias.reached i.full { background: var(--special-gold); border-color: var(--special-gold); }
  .dias i.now { background: var(--accent-sky-soft); border-color: var(--accent-sky); }
  .x { width: 26px; height: 26px; border: 1px solid var(--line-default); border-radius: 13px; background: var(--bg-surface); cursor: pointer; font: 700 11px var(--font-text); color: var(--ink-secondary); }
  footer { display: flex; justify-content: flex-end; margin-top: 8px; }
  .link { border: none; background: none; cursor: pointer; padding: 0; font: 700 12px var(--font-text); color: var(--accent-sky-deep); }
</style>
