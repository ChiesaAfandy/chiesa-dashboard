<script lang="ts">
  // Focus's controls, shared by the card (widget), the panel and the full page
  // (Figma 129–135): Sessions (with breaks, or a plain countdown: Settings →
  // Focus → Breaks) · Stopwatch, on one task.
  //   idle     pick the mode, the length and the task (Top 3, #1 picked; or any open task)
  //   running  the time left, when the break comes, Pause · Stop · +5 min
  //   done     the purple card: written in today's log · "what got done?" (added to
  //            the log line) · Start 5 min break · One more · Done
  //   break    the time left in purple, a little reminder (Settings) · Skip break
  //   stopped  (Stopwatch) the card: Start again · Edit time · Done
  // Closing hides it; a running timer keeps going in the clock.
  import type { PageContext } from '../../core/modules';
  import { breakMinutes, clockText, SESSIONS, type FocusMode, type FocusTask } from '../../core/rules/focus';
  import Popover from '../../kit/Popover.svelte';
  import type { Snippet } from 'svelte';
  import Tag from '../../ui/Tag.svelte';

  let { ctx, onclose, bigTime = true, compact = false, trail }: {
    ctx: PageContext;
    onclose: () => void;
    /** The countdown in big numbers. The card leaves it to the main clock. */
    bigTime?: boolean;
    /** Tighter rows (the Home card). */
    compact?: boolean;
    /** Shown at the end of the Start / Pause row (the card's "Peek ›"). */
    trail?: Snippet;
  } = $props();

  const focus = $derived(ctx.focus);
  const s = $derived(focus.state);
  const phase = $derived(s.phase);

  // Idle choices. They start from what was used last.
  let mode = $state<FocusMode>('pomodoro');
  let minutes = $state(25);
  let custom = $state(false);
  let task = $state<FocusTask | undefined>();
  let picking = $state(false);
  let filter = $state('');
  $effect.pre(() => {
    if (phase !== 'idle') return;
    mode = s.mode;
    minutes = s.minutes;
    task = s.task;
  });

  // Tasks come from whoever offers them (the Journal). Without it Focus just times.
  const tasks = $derived(ctx.ask('tasks'));
  // (They read today's page, so these follow it when it changes.)
  const top = $derived(tasks?.top() ?? []);
  const open = $derived(tasks?.all() ?? []);
  const filtered = $derived(open.filter((e) => e.text.toLowerCase().includes(filter.trim().toLowerCase())));
  // Nothing picked yet: Top 3's first open task.
  $effect(() => {
    if (phase === 'idle' && !task && top[0]) task = top[0];
  });

  const at = (ms: number) => new Date(ms).toTimeString().slice(0, 5);
  const length = $derived(mode === 'stopwatch' ? 0 : minutes);
  const startLabel = $derived(mode === 'stopwatch' ? 'Start stopwatch' : `Start ${minutes} min`);
  const subline = $derived.by(() => {
    if (s.mode === 'pomodoro') return `break at ${at(Date.now() + focus.shown)}`;
    if (s.mode === 'timer') return `ends at ${at(Date.now() + focus.shown)} · ${s.minutes} min`;
    return `started ${at(s.since)}`;
  });

  let editing = $state(false);
  let edited = $state(0);

  // A break brings one of the little reminders (Settings → Notifications), a different one each session.
  const nudges = $derived(ctx.prefs.shared.reminders.nudges.filter((n) => n.trim()));
  const breakNudge = $derived(ctx.prefs.shared.focus.breakNudges && nudges.length ? nudges[s.session % nudges.length] : '');

  // Sessions: Pomodoro with breaks, or a plain countdown (Settings → Focus → Breaks).
  const sessionsMode = $derived<FocusMode>(ctx.prefs.shared.focus.breaks ? 'pomodoro' : 'timer');
  const shownMode = $derived(phase === 'idle' ? mode : s.mode);
  function start() {
    ctx.focus.start({ mode: mode === 'stopwatch' ? 'stopwatch' : sessionsMode, minutes: length, task });
  }
  function onkeydown(event: KeyboardEvent) {
    if (event.key === 'Escape' && (picking || editing)) {
      event.stopPropagation();
      picking = editing = false;
    }
  }
</script>

<!-- Capture phase: Esc closes this part first, not the whole panel. -->
<svelte:window onkeydowncapture={onkeydown} />

{#if phase === 'done' || phase === 'stopped'}
  <!-- Session done / stopwatch stopped (purple). -->
  <section class="card" aria-label="Focus done">
    <h2>◷ {phase === 'done' ? `Focus done · ${s.minutes} min` : `Stopwatch stopped · ${clockText((s.logged?.minutes ?? 0) * 60_000)}`}</h2>
    <p class="on">{s.task ? `on ${s.task.text}` : 'no task picked'}{phase === 'done' && s.mode === 'pomodoro' ? ` · round ${s.session} of ${SESSIONS}` : ''}</p>
    {#if s.logged}
      <p class="written label-s">✓ written in {s.logged.date === ctx.today ? "today's" : 'the'} log{s.logged.note ? ' · with your note' : ''}</p>
      <input class="note" value={s.logged.note ?? ''} placeholder="What got done? (optional, Enter)" aria-label="What got done"
        onchange={(e) => ctx.focus.noteLogged(e.currentTarget.value)} onkeydown={(e) => e.key === 'Enter' && e.currentTarget.blur()} />
    {/if}
    {#if editing}
      <div class="row">
        <input type="number" min="1" max="600" bind:value={edited} aria-label="Minutes" />
        <span class="label-s">min</span>
        <button class="fill" onclick={() => { ctx.focus.editLogged(edited); editing = false; }}>Save</button>
        <button onclick={() => (editing = false)}>Cancel</button>
      </div>
    {:else}
      <div class="row">
        {#if phase === 'done' && s.mode === 'pomodoro'}
          <button class="fill" onclick={() => ctx.focus.startBreak()}>Start {breakMinutes(s.session)} min break</button>
          <button onclick={() => ctx.focus.again()}>One more</button>
        {:else if phase === 'done'}
          <button class="fill" onclick={() => ctx.focus.again()}>Again</button>
        {:else}
          <button class="fill" onclick={() => ctx.focus.start({ mode: 'stopwatch', minutes: 0, task: s.task })}>Start again</button>
          {#if s.logged}<button onclick={() => { edited = s.logged!.minutes; editing = true; }}>Edit time</button>{/if}
        {/if}
        <button onclick={() => { ctx.focus.dismiss(); onclose(); }}>Done</button>
      </div>
    {/if}
  </section>
{:else}
  <div class="controls">
    {#if phase === 'break'}
      {#if bigTime}
        <div class="time-row">
          <span class="big purple">{clockText(focus.shown)}</span>
          <span class="side"><b>break left</b><span class="label-s">then round {(s.session % SESSIONS) + 1} of {SESSIONS}</span></span>
        </div>
      {:else}
        <p class="small label-s purple-text">break left {clockText(focus.shown)} · then round {(s.session % SESSIONS) + 1} of {SESSIONS}</p>
      {/if}
      {#if breakNudge}<p class="nudge"><span class="ring"></span>{breakNudge}</p>{/if}
      <div class="row"><button onclick={() => ctx.focus.dismiss()}>Skip break</button>{@render trail?.()}</div>
    {:else}
      {#if phase === 'idle'}<!-- while running, the mode is in the line below -->
      <div class="modes" role="tablist">
        <span class="seg">
          {#each [['sessions', 'Sessions'], ['stopwatch', 'Stopwatch']] as [id, name]}
            {@const on = id === 'stopwatch' ? shownMode === 'stopwatch' : shownMode !== 'stopwatch'}
            <button role="tab" class:on aria-selected={on} disabled={phase !== 'idle'}
              title={id === 'sessions' ? (ctx.prefs.shared.focus.breaks ? 'Countdown with a break after each (Settings → Focus)' : 'Countdown, no breaks (Settings → Focus)') : 'Counts up until you stop'}
              onclick={() => { mode = id === 'stopwatch' ? 'stopwatch' : sessionsMode; }}>{name}</button>
          {/each}
        </span>
        {#if phase === 'idle' && mode !== 'stopwatch'}
          <span class="grow"></span>
          {#each [25, 50] as m}
            <button class="len" class:on={!custom && minutes === m} onclick={() => { custom = false; minutes = m; }}>{m} min</button>
          {/each}
          {#if custom}
            <input class="len" type="number" min="1" max="600" bind:value={minutes} aria-label="Minutes" />
          {:else}
            <button class="len" class:on={minutes !== 25 && minutes !== 50} title="Any length" onclick={() => (custom = true)}>{minutes !== 25 && minutes !== 50 ? `${minutes} min` : '…'}</button>
          {/if}
        {/if}
      </div>
      {/if}

      {#if phase === 'idle' && !tasks}
        <div class="row"><button class="fill" onclick={start}>{startLabel}</button>{@render trail?.()}</div>
      {:else if phase === 'idle'}
        <p class="head label-s">Work on
          <span class="pick-wrap">
            <button class="link label-s" onclick={() => (picking = !picking)}>Other task ›</button>
            {#if picking}
              <Popover title="Work on" width={380} onclose={() => (picking = false)}>
                <input class="filter" bind:value={filter} placeholder="type to filter…" aria-label="Filter tasks" />
                {#each filtered as e, i (e.id ?? i)}
                  <button class="option" onclick={() => { task = e; picking = false; filter = ''; }}><span class="dia"></span><span class="text">{e.text}</span>{#if e.tag}<Tag tag={e.tag} faint />{/if}</button>
                {:else}
                  <p class="empty label-s">No open task matches.</p>
                {/each}
              </Popover>
            {/if}
          </span>
        </p>
        <div class="tasks" class:compact>
          {#each top as e, i (e.id ?? i)}
            <button class="task" class:on={task?.id === e.id} onclick={() => (task = e)}>
              <span class="dia"></span><b>{i + 1}</b><span class="text">{e.text}</span>{#if e.tag}<Tag tag={e.tag} faint />{/if}
            </button>
          {/each}
          {#if task && !top.some((e) => e.id === task!.id)}
            <button class="task on"><span class="dia"></span><span class="text">{task.text}</span>{#if task.tag}<Tag tag={task.tag} faint />{/if}</button>
          {/if}
          {#if !top.length && !task}<p class="empty label-s">No open Top 3 today. Pick any task, or start without one.</p>{/if}
        </div>
        <div class="row">
          <button class="fill" onclick={start}>{startLabel}</button>
          {@render trail?.()}
        </div>
      {:else}
        {#if bigTime}
        <div class="time-row" class:paused={phase === 'paused'}>
          <span class="big">{clockText(focus.shown)}</span>
          <span class="side">
            <b>{phase === 'paused' ? 'paused' : s.mode === 'stopwatch' ? 'so far' : 'left'}</b>
            <span class="label-s">{subline}</span>
            {#if s.mode === 'pomodoro'}
              <span class="sessions">{#each { length: SESSIONS } as _, i}<i class:full={i < s.session}></i>{/each}<span class="label-s">round {s.session} of {SESSIONS}</span></span>
            {/if}
          </span>
        </div>
        {:else}
          <p class="small label-s">{phase === 'paused' ? 'paused' : s.mode === 'stopwatch' ? 'so far' : 'left'} {clockText(focus.shown)} · {subline}{s.mode === 'pomodoro' ? ` · round ${s.session} of ${SESSIONS}` : ''}</p>
        {/if}
        {#if s.task}<p class="current"><span class="dia"></span><span class="text">{s.task.text}</span>{#if s.task.tag}<Tag tag={s.task.tag} faint />{/if}</p>{/if}
        <div class="row">
          {#if phase === 'paused'}
            <button class="fill" onclick={() => ctx.focus.resume()}>Resume</button>
          {:else}
            <button class="fill" onclick={() => ctx.focus.pause()}>Pause</button>
          {/if}
          <button onclick={() => ctx.focus.stop()}>{s.mode === 'stopwatch' ? 'Stop & log' : 'Stop'}</button>
          {#if s.mode !== 'stopwatch'}<button onclick={() => ctx.focus.addMinutes(5)}>+5 min</button>{/if}
          {@render trail?.()}
        </div>
      {/if}
    {/if}
  </div>
{/if}

<style>
  .modes { display: flex; align-items: center; gap: 6px; }
  .nudge { display: flex; align-items: center; gap: 8px; margin: 4px 0 10px; font: 600 14px var(--font-text); color: var(--ritual-purple); }
  .ring { width: 9px; height: 9px; border-radius: 50%; border: 1.5px solid var(--ritual-purple); }
  .grow { flex: 1; }
  button { height: 32px; padding: 0 12px; border: 1px solid var(--line-default); border-radius: 8px; background: var(--bg-surface); cursor: pointer; font: 600 13px var(--font-text); color: var(--ink-primary); }
  button:hover:not(:disabled) { border-color: var(--accent-sky); }
  button:disabled { cursor: default; color: var(--ink-secondary); }
  .modes button.on, button.fill { color: var(--ink-on-fill); background: var(--accent-sky); border-color: var(--accent-sky); }
  .modes button.on:disabled { color: var(--ink-on-fill); }
  .len { min-width: 64px; text-align: center; white-space: nowrap; }
  input.len { height: 32px; padding: 0 8px; border: 1px solid var(--accent-sky); border-radius: 8px; font: 600 13px var(--font-text); }
  .len.on { color: var(--ink-on-fill); background: var(--accent-sky); border-color: var(--accent-sky); }
  .head { display: flex; align-items: center; justify-content: space-between; margin: 16px 0 6px; color: var(--ink-secondary); }
  .tasks { display: grid; gap: 8px; }
  .tasks.compact { gap: 4px; }
  .tasks.compact .task { height: 30px; font-size: 13px; }
  .seg { display: inline-flex; padding: 2px; gap: 2px; border: 1px solid var(--line-default); border-radius: 10px; background: var(--bg-surface); }
  .seg button { height: 28px; border: none; border-radius: 8px; background: none; }
  .seg button:not(.on):hover:not(:disabled) { background: var(--accent-sky-soft); }
  .task, .option { display: flex; align-items: center; gap: 10px; width: 100%; height: 34px; padding: 0 12px; text-align: left; font: 500 14px var(--font-text); }
  .task b { font: 600 12px var(--font-text); color: var(--accent-sky-deep); }
  .task.on { border: 2px solid var(--accent-sky); background: var(--accent-sky-soft); }
  .text { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .dia { flex: none; width: 9px; height: 9px; transform: rotate(45deg); border: 1.5px solid var(--accent-sky); border-radius: 2px; }
  .task.on .dia { background: var(--accent-sky); }
  .row { display: flex; align-items: center; gap: 10px; margin-top: 14px; }
  .pick-wrap { position: relative; }
  .link { height: auto; min-height: 28px; padding: 0; border: none; background: none; color: var(--accent-sky-deep); font-weight: 600; }
  .link:hover { text-decoration: underline; }
  .filter { width: 340px; height: 34px; margin-bottom: 6px; padding: 0 10px; border: 2px solid var(--accent-sky); border-radius: 8px; font: 500 14px var(--font-text); }
  .option { border: none; }
  .option:hover { background: var(--accent-sky-soft); }
  .empty { margin: 4px 2px; color: var(--ink-secondary); }

  .small { margin: 2px 0 0; color: var(--ink-secondary); }
  .small.purple-text { color: var(--ritual-purple); font-weight: 700; }
  .time-row { display: flex; align-items: center; gap: 18px; margin-top: 4px; }
  .big { font: 300 76px/1 var(--font-title); color: var(--ink-primary); letter-spacing: 1px; }
  .big.purple { color: var(--ritual-purple); }
  .paused .big { color: var(--ink-secondary); }
  .side { display: grid; gap: 4px; }
  .side b { font: 600 15px var(--font-text); color: var(--ink-secondary); }
  .side .label-s { color: var(--ink-secondary); }
  .sessions { display: flex; align-items: center; gap: 8px; }
  .sessions i { width: 10px; height: 10px; transform: rotate(45deg); border: 1.5px solid var(--accent-sky); border-radius: 2px; }
  .sessions i.full { background: var(--accent-sky); }
  .current { display: flex; align-items: center; gap: 10px; height: 34px; margin: 14px 0 0; padding: 0 12px; border-radius: 8px; background: var(--accent-sky-soft); font: 500 14px var(--font-text); }

  .card {
    padding: 16px 18px;
    background: color-mix(in srgb, var(--ritual-purple) 10%, white);
    border: 2px solid color-mix(in srgb, var(--ritual-purple) 60%, white);
    border-radius: 12px;
  }
  .card h2 { margin: 0; font: 600 19px var(--font-text); color: var(--ritual-purple); }
  .card .on { margin: 10px 0 8px; font: 500 14px var(--font-text); color: var(--ink-primary); }
  .written { display: inline-block; margin: 0; padding: 3px 10px; border-radius: 6px; background: white; color: var(--ritual-purple); font-weight: 600; }
  .card button.fill { background: var(--ritual-purple); border-color: var(--ritual-purple); }
  .card input.note { display: block; width: 100%; box-sizing: border-box; height: 34px; margin: 10px 0 12px; padding: 0 12px; border: 1px solid color-mix(in srgb, var(--ritual-purple) 45%, white); background: white; font: 500 14px var(--font-text); color: var(--ink-primary); }
  .card input.note:focus { outline: none; border-color: var(--ritual-purple); }
  .card input { width: 70px; height: 32px; padding: 0 8px; border: 2px solid var(--ritual-purple); border-radius: 8px; font: 600 14px var(--font-text); }
</style>
