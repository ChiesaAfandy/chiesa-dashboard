<script lang="ts">
  // Focus's widget (Figma 129–130): a paper card under the Today card, opened
  // by the Focus diamond by the clock (or the clock while a timer runs, or the
  // next-up chip). Quick actions: start, the length, the task; while running
  // the task and Pause · Stop · +5 min (the time itself is on the main clock).
  //
  // Its peek is not a second box: the card grows (Figma 135). Below the
  // controls it opens Today · Week, with the level control and Close; the ✕
  // and "Peek ›" step aside while it is open.
  import type { SlotProps } from '../../core/modules';
  import { SESSIONS } from '../../core/rules/focus';
  import CloseButton from '../../ui/CloseButton.svelte';
  import LevelBar from '../../ui/LevelBar.svelte';
  import FocusControls from './FocusControls.svelte';
  import FocusPeek from './FocusPeek.svelte';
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
      : s.phase === 'break' ? `break · then round ${(s.session % SESSIONS) + 1} of ${SESSIONS}`
      : s.mode === 'pomodoro' ? `round ${s.session} of ${SESSIONS}` : s.mode === 'timer' ? 'timer' : 'stopwatch',
  );
  const close = () => (focusUi.open = false);

  // The open peek page ("today" / "week"), when the card has grown.
  const lane = $derived((['left', 'right'] as const).find((side) => ctx.view.lanes[side].quick?.startsWith('focus:')));
  const page = $derived(lane ? ctx.view.lanes[lane].quick!.slice('focus:'.length) : null);
  const closePeek = () => lane && (ctx.view.lanes[lane].quick = null);
  // Grows into the panel (and back): the same name as the Focus panel, unless that is open right now.
  const panelOpen = $derived(ctx.view.lanes.left.panel?.module === 'focus' || ctx.view.lanes.right.panel?.module === 'focus');
</script>

<!-- Like every Home card: clicking the card (not a control) opens the peek, the title the panel. -->
<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
<section class="card" class:grown={!!page} data-hit aria-label="Focus" style:view-transition-name={panelOpen ? undefined : 'level-focus'}
  onclick={(event) => { if (!(event.target as HTMLElement).closest('button, input, select, textarea, label')) ctx.peek('focus'); }}>
  <header>
    <button class="tag" title="Open panel" onclick={() => ctx.open('focus', 'focus')}><span class="clock">◷</span>Focus</button>
    <span class="meta label-s">{meta}</span>
    <span class="dias" class:reached aria-label="{sessions.length} of {goal} sessions today" title="Daily goal: {goal} sessions (Settings → Focus)">
      {#each { length: Math.max(goal, sessions.length) } as _, i}<i class:full={i < sessions.length} class:now={i === sessions.length && s.phase === 'running'}></i>{/each}
    </span>
    {#if !page}<button class="x" onclick={close} aria-label="Close Focus" title="Close (the timer keeps running in the clock)">✕</button>{/if}
  </header>
  <FocusControls {ctx} onclose={close} bigTime={false} compact>
    {#snippet trail()}{#if !page}<button class="link" onclick={() => ctx.peek('focus')}>Peek ›</button>{/if}{/snippet}
  </FocusControls>
  {#if page}
    <div class="grown-part">
      <div class="bar">
        <LevelBar {ctx} level={1} module="focus" />
        <nav class="pages" aria-label="Pages">
          {#each [['today', 'Today'], ['week', 'Week']] as [id, name]}<button class:on={page === id} onclick={() => ctx.peek('focus', id)}>{name}</button>{/each}
        </nav>
        <CloseButton {ctx} module="focus" onclick={closePeek} />
      </div>
      {#key page}<FocusPeek {ctx} id={page} />{/key}
    </div>
  {/if}
</section>

<style>
  .card { cursor: pointer; }
  .card { padding: 16px 24px 12px; background: var(--journal-paper); border: 1px solid var(--journal-border); border-radius: 14px; box-shadow: var(--shadow-card); animation: rise var(--motion-base) ease-out; }
  header { display: flex; align-items: center; gap: 12px; margin-bottom: 10px; }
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
  .link { margin-left: auto; height: auto; }
  .grown-part { margin: 14px -24px -12px; padding: 12px 24px 16px; border-top: 1px solid var(--journal-border); background: rgb(255 255 255 / 0.6); border-radius: 0 0 14px 14px; animation: grow var(--motion-base) ease-out; }
  .bar { display: flex; align-items: center; gap: 12px; margin-bottom: 12px; }
  .pages { display: flex; gap: 4px; }
  .pages button { height: 24px; padding: 0 10px; border: none; border-radius: 12px; background: #f1f2f7; cursor: pointer; font: 700 11px var(--font-text); color: var(--ink-secondary); }
  .pages button.on { background: var(--ink-primary); color: var(--ink-on-fill); }
  @keyframes grow { from { opacity: 0; transform: translateY(-6px); } }
  .link { border: none; background: none; cursor: pointer; padding: 0; font: 700 12px var(--font-text); color: var(--accent-sky-deep); }
</style>
