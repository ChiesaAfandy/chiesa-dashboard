<script lang="ts">
  import { cardPress, toggleSheet } from '../../ui/cardPress';
  import { showTime } from '../../core/rules/showtime.svelte';
  import ListRow from '../../ui/ListRow.svelte';
  import Icon from '../../ui/Icon.svelte';
  import TitleTag from '../../ui/TitleTag.svelte';
  // Focus's widget: a thin strip under the Today card (Figma page 4, "Focus
  // card · round 2", option A), opened by the Focus diamond by the clock (or
  // the clock while a timer runs, or the next-up chip).
  //
  //   idle     [◷ Focus] [◆ 1 Complete Glow Up… ▾] [25 min ▾] [Start]
  //            today 50 min · 2 of 4 ◆◆◇◇                    Open › ✕
  //   running  [◷ Focus] ◆ Complete Glow Up…    [Pause] [Stop] [+5]
  //            round 2 of 4 · break at 21.40
  //   break    [◷ Focus] break · 4.12 left               [Skip break]
  //            a little reminder (Settings → Focus)
  //   done / stopped: the purple card from FocusControls under the strip.
  //
  // The task and the length are menus. Lengths keep breaks (Pomodoro);
  // Stopwatch counts up. The panel has every control (Timer too).
  import type { SlotProps } from '../../core/modules';
  import { breakMinutes, clockText, SESSIONS, type FocusMode, type FocusTask } from '../../core/rules/focus';
  import Popover from '../../kit/Popover.svelte';
  import Tag from '../../ui/Tag.svelte';
  import FocusControls from './FocusControls.svelte';
  import { loadSessions } from './load';
  import { duration, total, type Session } from './stats';
  import { focusUi } from './state.svelte';

  let { ctx }: SlotProps = $props();

  const focus = $derived(ctx.focus);
  const s = $derived(focus.state);
  const phase = $derived(s.phase);
  let sessions = $state<Session[]>([]);
  $effect(() => {
    void ctx.version;
    void s.logged;
    void loadSessions(ctx, 1).then((all) => (sessions = all.filter((x) => x.day === ctx.today)));
  });
  // The day's goal (Settings → Focus): one diamond per session, filled as they are done.
  const goal = $derived(ctx.prefs.shared.focus.goal);
  const reached = $derived(sessions.length >= goal);
  // ✕ closes the card, and its peek with it (the card stays while its peek is open).
  const close = () => {
    focusUi.open = false;
    ctx.close('focus');
  };

  // Idle choices, starting from what was used last.
  let mode = $state<FocusMode>('pomodoro');
  let minutes = $state(25);
  let task = $state<FocusTask | undefined>();
  $effect.pre(() => {
    if (phase !== 'idle') return;
    mode = s.mode;
    minutes = s.minutes;
    task = s.task;
  });
  // Tasks come from the "today's tasks" role (the Journal); nobody filling it, Focus just times.
  const tasks = $derived(ctx.fillers('todays-tasks').length ? ctx.roles('todays-tasks') : undefined);
  const top = $derived(tasks?.top() ?? []);
  const open = $derived(tasks?.all() ?? []);
  $effect(() => {
    if (phase === 'idle' && !task && top[0]) task = top[0];
  });

  // The two menus.
  let menu = $state<null | 'task' | 'length'>(null);
  let filter = $state('');
  let other = $state(false); // "Other length…" typed in
  const filtered = $derived(open.filter((e) => e.text.toLowerCase().includes(filter.trim().toLowerCase())));
  const rank = $derived(task ? top.findIndex((e) => e.id === task!.id) + 1 : 0);
  const lengthName = $derived(mode === 'stopwatch' ? 'Stopwatch' : `${minutes} min`);
  const pickTask = (t: FocusTask | undefined) => { task = t; menu = null; filter = ''; };
  const pickLength = (m: number | 'stopwatch') => {
    if (m === 'stopwatch') mode = 'stopwatch';
    else { mode = mode === 'timer' ? 'timer' : 'pomodoro'; minutes = m; }
    menu = null; other = false;
  };
  // The menu's text box takes the typing (after the menu card focuses itself).
  const focusSoon = (node: HTMLElement) => void setTimeout(() => node.focus({ preventScroll: true }));
  const start = () => ctx.focus.start({ mode, minutes: mode === 'stopwatch' ? 0 : minutes, task });

  // Running.
  const at = (ms: number) => showTime(new Date(ms).toTimeString().slice(0, 5));
  const runLine = $derived.by(() => {
    if (phase === 'paused') return `paused · ${clockText(focus.shown)} ${s.mode === 'stopwatch' ? 'so far' : 'left'}`;
    if (s.mode === 'pomodoro') return `round ${s.session} of ${SESSIONS} · break at ${at(Date.now() + focus.shown)}`;
    if (s.mode === 'timer') return `ends at ${at(Date.now() + focus.shown)}`;
    return `started ${at(s.since)}`;
  });
  // Open › opens the sheet, in Compact too: a quick look at Focus is what Compact keeps it for
  // (Chiesa 3 Dec 00.01; on 2 Dec 22.45 it went straight to the full page).
  const openFocus = () => ctx.peek('focus');
  const nudges = $derived(ctx.prefs.shared.reminders.nudges.filter((n) => n.trim()));
  const breakLine = $derived(ctx.prefs.shared.focus.breakNudges && nudges.length ? nudges[s.session % nudges.length] : `then round ${(s.session % SESSIONS) + 1} of ${SESSIONS}`);
</script>

<!-- Like every Home card (R4b, audit E1): clicking the card (not a control) or Open › opens its sheet; the title is a label. -->
<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
<section class="card" data-hit data-skin="focus" aria-label="Focus" use:cardPress
  onclick={(event) => { if (!(event.target as HTMLElement).closest('button, input, select, textarea, label, .menu')) toggleSheet(ctx, 'focus'); }}>
  <div class="row">
    <span class="head-tag"><TitleTag text="Focus" mark="clock" /></span>

    {#if phase === 'idle'}
      <span class="anchor grow">
        <button class="pick task" class:none={!task} onclick={() => (menu = menu === 'task' ? null : 'task')} title={task?.text ?? 'No task'}>
          <i class="dia" class:on={!!task}></i>{#if rank}<b>{rank}</b>{/if}<span class="text">{task?.text ?? 'No task'}</span><span class="caret"><Icon name="caret-down" size={12} weight="bold" /></span>
        </button>
        {#if menu === 'task'}
          <Popover title="Work on" width={340} onclose={() => (menu = null)}>
            <div class="menu">
              {#each top as e, i (e.id ?? i)}
                <ListRow density="compact" selected={task?.id === e.id} mark={task?.id === e.id ? 'done' : 'task'} text="{i + 1}  {e.text}" tag={e.tag} onclick={() => pickTask(e)} />
              {/each}
              {#if tasks}
                <input class="filter" data-throwaway bind:value={filter} placeholder="any open task: type to find…" aria-label="Find a task" use:focusSoon />
                {#if filter.trim()}
                  {#each filtered.slice(0, 6) as e, i (e.id ?? i)}
                    <ListRow density="compact" mark="task" text={e.text} tag={e.tag} onclick={() => pickTask(e)} />
                  {:else}
                    <p class="empty label-s">No open task matches.</p>
                  {/each}
                {/if}
              {/if}
              <ListRow density="compact" muted text="No task" onclick={() => pickTask(undefined)} />
            </div>
          </Popover>
        {/if}
      </span>
      <span class="anchor">
        <button class="pick" onclick={() => (menu = menu === 'length' ? null : 'length')}>{lengthName}<span class="caret"><Icon name="caret-down" size={12} weight="bold" /></span></button>
        {#if menu === 'length'}
          <Popover title="Length" width={200} onclose={() => (menu = null)}>
            <div class="menu">
              {#each [25, 50] as m}<button class="option" class:on={mode !== 'stopwatch' && minutes === m} onclick={() => pickLength(m)}>{m} min</button>{/each}
              {#if other}
                <input class="filter" type="number" min="1" max="600" value={minutes} aria-label="Minutes" use:focusSoon
                  onkeydown={(e) => e.key === 'Enter' && pickLength(Math.max(1, Number(e.currentTarget.value) || 25))} />
              {:else}
                <button class="option" class:on={mode !== 'stopwatch' && minutes !== 25 && minutes !== 50} onclick={() => (other = true)}>Other length…</button>
              {/if}
              <hr />
              <button class="option" class:on={mode === 'stopwatch'} onclick={() => pickLength('stopwatch')}>Stopwatch</button>
            </div>
          </Popover>
        {/if}
      </span>
      <button class="btn small main" onclick={start}>Start</button>
    {:else if phase === 'running' || phase === 'paused'}
      <span class="current grow" title={s.task?.text}><i class="dia on"></i><span class="text">{s.task?.text ?? (s.mode === 'stopwatch' ? 'Stopwatch' : 'Focus')}</span></span>
      {#if phase === 'paused'}<button class="btn small main" onclick={() => ctx.focus.resume()}>Resume</button>{:else}<button class="btn small main" onclick={() => ctx.focus.pause()}>Pause</button>{/if}
      <button class="btn small" onclick={() => ctx.focus.stop()}>{s.mode === 'stopwatch' ? 'Stop & log' : 'Stop'}</button>
      {#if s.mode !== 'stopwatch'}<button class="btn small" onclick={() => ctx.focus.addMinutes(5)} title="5 more minutes">+5</button>{/if}
    {:else if phase === 'break'}
      <span class="current grow purple"><span class="text">break · {clockText(focus.shown)} left</span></span>
      <button class="btn small" onclick={() => ctx.focus.dismiss()}>Skip break</button>
    {:else}
      <span class="grow"></span>
    {/if}
  </div>

  {#if phase === 'done' || phase === 'stopped'}
    <div class="done"><FocusControls {ctx} onclose={close} bigTime={false} /></div>
  {/if}

  <div class="foot">
    {#if phase === 'idle'}
      <span class="meta label-s">today {duration(total(sessions))} · {reached ? 'goal reached' : `${sessions.length} of ${goal}`}</span>
      <span class="dias" class:reached aria-label="{sessions.length} of {goal} sessions today" title="Daily goal: {goal} sessions (Settings → Focus)">
        {#each { length: Math.max(goal, sessions.length) } as _, i}<i class:full={i < sessions.length}></i>{/each}
      </span>
    {:else if phase === 'break'}
      <span class="meta label-s purple"><span class="ring"></span>{breakLine} · {breakMinutes(s.session)} min break</span>
    {:else if phase === 'running' || phase === 'paused'}
      <span class="meta label-s">{runLine}</span>
    {/if}
    <button class="btn small quiet open" onclick={openFocus}>Open ›</button>
    <button class="btn small quiet x" onclick={close} aria-label="Close Focus" title="Close (the timer keeps running in the clock)"><Icon name="x" size={13} weight="bold" /></button>
  </div>
</section>

<style>
  /* A clickable card answers the mouse (audit I8). */
  .head-tag { flex: none; display: inline-flex; margin-right: 8px; }
  .card { cursor: pointer; padding: 16px 20px 10px 24px; background: var(--journal-paper); border: 1px solid var(--journal-border); border-radius: 14px; box-shadow: var(--shadow-card); animation: rise var(--motion-base) ease-out; }
  .row { display: flex; align-items: center; gap: 8px; }
  .grow { flex: 1; min-width: 0; }
  .anchor { position: relative; display: flex; }

  .pick, .option { flex: none; height: 32px; padding: 0 12px; border: 1px solid var(--line-default); border-radius: 8px; background: var(--bg-surface); cursor: pointer; font: 600 13px var(--font-text); color: var(--ink-primary); white-space: nowrap; }
  .pick:hover { border-color: var(--action); }
  .pick { display: inline-flex; align-items: center; gap: 6px; transition: transform var(--press-out) var(--ease-press), border-color var(--motion-fast); }
  .pick:active { transform: scale(var(--press-scale)); transition-duration: var(--press-in); }
  .option:active { background: color-mix(in srgb, var(--action) 18%, var(--action-soft)); }
  .pick.task { flex: 1; min-width: 0; border: 1.5px solid var(--action); background: var(--action-soft); }
  .pick.task.none { border-color: var(--line-default); background: var(--bg-surface); color: var(--ink-secondary); }
  .pick b { font: 700 12px var(--font-text); color: var(--action-strong); }
  .caret { font-size: 12px; color: var(--action-strong); }
  .text { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; text-align: left; }
  .dia { flex: none; width: 9px; height: 9px; transform: rotate(45deg); border: 1.5px solid var(--action); border-radius: 2px; }
  .dia.on { background: var(--action); }
  .current { display: flex; align-items: center; gap: 8px; font: 600 14px var(--font-text); color: var(--ink-primary); }
  .current.purple { color: var(--ritual-purple); font-weight: 700; }

  .foot { display: flex; align-items: center; gap: 10px; margin-top: 12px; min-height: 24px; }
  .meta { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--ink-secondary); }
  .meta.purple { display: inline-flex; align-items: center; gap: 8px; color: var(--ritual-purple); font-weight: 600; }
  .ring { width: 8px; height: 8px; border-radius: 50%; border: 1.5px solid var(--ritual-purple); }
  .dias { display: flex; gap: 6px; }
  .dias i { width: 9px; height: 9px; transform: rotate(45deg); border: 1.3px solid var(--line-default); border-radius: 2px; background: var(--bg-surface); }
  .dias i.full { background: var(--action); border-color: var(--action); }
  .dias.reached i.full { background: var(--special-gold); border-color: var(--special-gold); }
  .open { margin-left: auto; }
  .x { width: 28px; padding: 0; }
  .done { margin-top: 12px; }

  .menu { display: grid; gap: 2px; }
  .option { display: flex; align-items: center; gap: 8px; width: 100%; height: 34px; border: none; text-align: left; font: 600 13px var(--font-text); }
  .option:hover, .option.on { background: var(--action-soft); }
  .filter { height: 32px; margin: 6px 0 2px; padding: 0 10px; border: 1px solid var(--line-default); border-radius: 8px; font: 500 13px var(--font-text); }
  .filter:focus { outline: none; border-color: var(--action); }
  hr { width: 100%; margin: 4px 0; border: none; border-top: 1px solid var(--line-soft); }
  .empty { margin: 4px 8px; color: var(--ink-secondary); }
</style>
