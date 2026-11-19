<script lang="ts">
  // Focus's widget: a thin strip under the Today card (Figma page 4, "Focus
  // card · round 2", option A), opened by the Focus diamond by the clock (or
  // the clock while a timer runs, or the next-up chip).
  //
  //   idle     [◷ Focus] [◆ 1 Complete Glow Up… ▾] [25 min ▾] [Start]
  //            today 50 min · 2 of 4 ◆◆◇◇                    Peek › ✕
  //   running  [◷ Focus] ◆ Complete Glow Up…    [Pause] [Stop] [+5]
  //            round 2 of 4 · break at 21.40 · the time is on the clock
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
  const tasks = $derived(ctx.ask('tasks'));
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
  const at = (ms: number) => new Date(ms).toTimeString().slice(0, 5);
  const runLine = $derived.by(() => {
    if (phase === 'paused') return `paused · ${clockText(focus.shown)} ${s.mode === 'stopwatch' ? 'so far' : 'left'}`;
    if (s.mode === 'pomodoro') return `round ${s.session} of ${SESSIONS} · break at ${at(Date.now() + focus.shown)} · the time is on the clock`;
    if (s.mode === 'timer') return `ends at ${at(Date.now() + focus.shown)} · the time is on the clock`;
    return `started ${at(s.since)} · the time is on the clock`;
  });
  const nudges = $derived(ctx.prefs.shared.reminders.nudges.filter((n) => n.trim()));
  const breakLine = $derived(ctx.prefs.shared.focus.breakNudges && nudges.length ? nudges[s.session % nudges.length] : `then round ${(s.session % SESSIONS) + 1} of ${SESSIONS}`);
</script>

<!-- Like every Home card: clicking the card (not a control) opens the peek, the title the panel. -->
<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
<section class="card" data-hit aria-label="Focus"
  onclick={(event) => { if (!(event.target as HTMLElement).closest('button, input, select, textarea, label, .menu')) ctx.peek('focus'); }}>
  <div class="row">
    <button class="tag" title="Open panel" onclick={() => ctx.open('focus', 'focus')}><span class="clock">◷</span>Focus</button>

    {#if phase === 'idle'}
      <span class="anchor grow">
        <button class="pick task" class:none={!task} onclick={() => (menu = menu === 'task' ? null : 'task')} title={task?.text ?? 'No task'}>
          <i class="dia" class:on={!!task}></i>{#if rank}<b>{rank}</b>{/if}<span class="text">{task?.text ?? 'No task'}</span><span class="caret">▾</span>
        </button>
        {#if menu === 'task'}
          <Popover title="Work on" width={340} onclose={() => (menu = null)}>
            <div class="menu">
              {#each top as e, i (e.id ?? i)}
                <button class="option" class:on={task?.id === e.id} onclick={() => pickTask(e)}><i class="dia" class:on={task?.id === e.id}></i><b>{i + 1}</b><span class="text">{e.text}</span>{#if e.tag}<Tag tag={e.tag} faint />{/if}</button>
              {/each}
              {#if tasks}
                <input class="filter" data-throwaway bind:value={filter} placeholder="any open task: type to find…" aria-label="Find a task" use:focusSoon />
                {#if filter.trim()}
                  {#each filtered.slice(0, 6) as e, i (e.id ?? i)}
                    <button class="option" onclick={() => pickTask(e)}><i class="dia"></i><span class="text">{e.text}</span>{#if e.tag}<Tag tag={e.tag} faint />{/if}</button>
                  {:else}
                    <p class="empty label-s">No open task matches.</p>
                  {/each}
                {/if}
              {/if}
              <button class="option quiet" onclick={() => pickTask(undefined)}>No task</button>
            </div>
          </Popover>
        {/if}
      </span>
      <span class="anchor">
        <button class="pick" onclick={() => (menu = menu === 'length' ? null : 'length')}>{lengthName}<span class="caret">▾</span></button>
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
      <button class="fill" onclick={start}>Start</button>
    {:else if phase === 'running' || phase === 'paused'}
      <span class="current grow" title={s.task?.text}><i class="dia on"></i><span class="text">{s.task?.text ?? (s.mode === 'stopwatch' ? 'Stopwatch' : 'Focus')}</span></span>
      {#if phase === 'paused'}<button class="fill" onclick={() => ctx.focus.resume()}>Resume</button>{:else}<button class="fill" onclick={() => ctx.focus.pause()}>Pause</button>{/if}
      <button onclick={() => ctx.focus.stop()}>{s.mode === 'stopwatch' ? 'Stop & log' : 'Stop'}</button>
      {#if s.mode !== 'stopwatch'}<button onclick={() => ctx.focus.addMinutes(5)} title="5 more minutes">+5</button>{/if}
    {:else if phase === 'break'}
      <span class="current grow purple"><span class="text">break · {clockText(focus.shown)} left</span></span>
      <button onclick={() => ctx.focus.dismiss()}>Skip break</button>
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
    <button class="link" onclick={() => ctx.peek('focus')}>Peek ›</button>
    <button class="x" onclick={close} aria-label="Close Focus" title="Close (the timer keeps running in the clock)">✕</button>
  </div>
</section>

<style>
  .card { cursor: pointer; padding: 16px 20px 10px 24px; background: var(--journal-paper); border: 1px solid var(--journal-border); border-radius: 14px; box-shadow: var(--shadow-card); animation: rise var(--motion-base) ease-out; }
  .row { display: flex; align-items: center; gap: 8px; }
  .tag { flex: none; display: inline-flex; align-items: center; gap: 8px; margin-right: 8px; padding: 5px 16px 5px 14px; border: none; cursor: pointer; color: var(--ink-on-fill); background: var(--ink-primary); border-radius: 6px 12px 6px 12px; box-shadow: 4px 6px 0 var(--accent-sky); font: 500 19px/1.35 var(--font-title); }
  .tag:hover { box-shadow: 4px 6px 0 var(--accent-sky-deep); }
  .clock { font: 700 15px var(--font-text); }
  .grow { flex: 1; min-width: 0; }
  .anchor { position: relative; display: flex; }

  button { flex: none; height: 32px; padding: 0 12px; border: 1px solid var(--line-default); border-radius: 8px; background: var(--bg-surface); cursor: pointer; font: 600 13px var(--font-text); color: var(--ink-primary); white-space: nowrap; }
  button:hover { border-color: var(--accent-sky); }
  button.fill { color: var(--ink-on-fill); background: var(--accent-sky); border-color: var(--accent-sky); font-weight: 700; }
  .pick { display: inline-flex; align-items: center; gap: 6px; }
  .pick.task { flex: 1; min-width: 0; border: 1.5px solid var(--accent-sky); background: var(--accent-sky-soft); }
  .pick.task.none { border-color: var(--line-default); background: var(--bg-surface); color: var(--ink-secondary); }
  .pick b { font: 700 12px var(--font-text); color: var(--accent-sky-deep); }
  .caret { font-size: 11px; color: var(--accent-sky-deep); }
  .text { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; text-align: left; }
  .dia { flex: none; width: 9px; height: 9px; transform: rotate(45deg); border: 1.5px solid var(--accent-sky); border-radius: 2px; }
  .dia.on { background: var(--accent-sky); }
  .current { display: flex; align-items: center; gap: 8px; font: 600 14px var(--font-text); color: var(--ink-primary); }
  .current.purple { color: var(--ritual-purple); font-weight: 700; }

  .foot { display: flex; align-items: center; gap: 10px; margin-top: 12px; min-height: 24px; }
  .meta { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--ink-secondary); }
  .meta.purple { display: inline-flex; align-items: center; gap: 8px; color: var(--ritual-purple); font-weight: 600; }
  .ring { width: 8px; height: 8px; border-radius: 50%; border: 1.5px solid var(--ritual-purple); }
  .dias { display: flex; gap: 6px; }
  .dias i { width: 9px; height: 9px; transform: rotate(45deg); border: 1.3px solid var(--line-default); border-radius: 2px; background: var(--bg-surface); }
  .dias i.full { background: var(--accent-sky); border-color: var(--accent-sky); }
  .dias.reached i.full { background: var(--special-gold); border-color: var(--special-gold); }
  .link { margin-left: auto; height: auto; padding: 0; border: none; background: none; font: 700 12px var(--font-text); color: var(--accent-sky-deep); }
  .x { width: 24px; height: 24px; padding: 0; border-radius: 12px; font: 700 10px var(--font-text); color: var(--ink-secondary); }
  .done { margin-top: 12px; }

  .menu { display: grid; gap: 2px; }
  .option { display: flex; align-items: center; gap: 8px; width: 100%; height: 34px; border: none; text-align: left; font: 600 13px var(--font-text); }
  .option:hover, .option.on { background: var(--accent-sky-soft); }
  .option b { font: 700 12px var(--font-text); color: var(--accent-sky-deep); }
  .option.quiet { color: var(--ink-secondary); font-weight: 500; }
  .filter { height: 32px; margin: 6px 0 2px; padding: 0 10px; border: 1px solid var(--line-default); border-radius: 8px; font: 500 13px var(--font-text); }
  .filter:focus { outline: none; border-color: var(--accent-sky); }
  hr { width: 100%; margin: 4px 0; border: none; border-top: 1px solid var(--line-soft); }
  .empty { margin: 4px 8px; color: var(--ink-secondary); }
</style>
