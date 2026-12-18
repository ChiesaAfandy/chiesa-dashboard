<script lang="ts">
  import { showTime } from '../../core/rules/showtime.svelte';
  // The main clock (Figma 134). The ring is a 24-hour day: top 00 · right 06
  // · bottom 12 · left 18. The part of the day already gone is coloured like
  // the sky at that hour (night navy → dawn pink → day sky → sunset orange),
  // the rest is a light track. Today's events are thick blocks as long as
  // they last (grey once past), Close the day a purple diamond, now a sun on
  // the ring (a moon at night). Inside, the sun rises and sets over a small
  // horizon. Seconds: a thin inner ring that fills once a minute, and ":25"
  // by the time. 12 or 24 h (Settings → Days and tags).
  //
  // While Focus runs it is the timer (Figma 130): the ring is the time left
  // (sky, purple on a break), the countdown big, and the time of day under
  // it. A click then opens the Focus card; otherwise the Calendar.
  import { pageCtx } from '../shell/context.svelte';
  import { clockReading, CORNERS, pieces, pointAt, skyAt, sunHeight } from '../../core/rules/clockface';
  import { breakMinutes, clockText, isActive } from '../../core/rules/focus';
  import { clashGroups, lanes } from '../../core/rules/overlap';
  import { minutesOf } from '../../core/rules/time';
  import { clock } from '../../state/clock.svelte';
  import { settings } from '../../state/settings.svelte';
  import { vault } from '../../state/vault.svelte';
  import { hoverRows } from '../../ui/hoverList';
  import { tipList } from '../../ui/tipList';

  // compact (Compact, 2 Dec): just the time, a little heavier, nothing under 12 px.
  let { size = 240, onopen, title: label, compact = false }: { size?: number; onopen?: () => void; title?: string; compact?: boolean } = $props();
  const scene = `clock-scene-${Math.random().toString(36).slice(2, 8)}`; // one clip per clock on screen

  const now = $derived(clock.now);
  const minutes = $derived(now.getHours() * 60 + now.getMinutes());
  const reading = $derived(clockReading(now, settings.clock.hour24));
  const date = $derived(`${now.getDate()} / ${now.getMonth() + 1}`);
  const night = $derived(sunHeight(minutes) < -0.3); // after ~19.10, before ~04.50

  // The day so far, in sky colours, as short pieces.
  const gone = $derived(pieces(0, minutes, 15));
  // Today's events as blocks (an hour when the line has no end), Close the day as a purple diamond,
  // a reminder's nudge as a dot: a moment, not an hour (report 30 Nov 23.57).
  // Two at the same time (R12 D19): the second goes on an inner band instead of covering the first.
  const INNER_BAND = 0.925;
  const inward = (p: { x1: number; y1: number; x2: number; y2: number }) => ({ x1: 120 + (p.x1 - 120) * INNER_BAND, y1: 120 + (p.y1 - 120) * INNER_BAND, x2: 120 + (p.x2 - 120) * INNER_BAND, y2: 120 + (p.y2 - 120) * INNER_BAND });
  const blocks = $derived.by(() => {
    // Outside calendars (1.7.0): only those shown on Home now, drawn thin in their colour (R12 D10–D13).
    const timed = vault.items.filter((i) => i.time && (i.kind === 'event' || i.kind === 'task') && !i.ritual && !i.nudge && (!i.outside || i.outside.home));
    const at = lanes(timed);
    // Things at the same time share one hover (report 10 Dec: "hovering on the overlapped
    // schedule is kinda difficult"): a clash group lights up together and is named
    // "14.00 · 2 planned", like the Calendar; one thing alone keeps its own name.
    // 1.16.0 (D16): a clash group also shows its hover list beside the clock, at once; the date stays.
    const groups = clashGroups(timed);
    const named = (g: number[]) => {
      if (g.length === 1) { const i = timed[g[0]]; return `${showTime(i.time)} ${i.title}${i.outside ? ` · ${i.outside.name}` : ''}`; }
      const first = g.map((n) => timed[n].time!).sort((a, b) => minutesOf(a) - minutesOf(b))[0]; // "9.00" before "10.00"
      return `${showTime(first)} · ${g.length} planned`;
    };
    return timed.flatMap((i, n) => {
      const from = minutesOf(i.time!);
      const to = i.end ? minutesOf(i.end) : from + 60;
      const inner = (at[n]?.lane ?? 0) > 0;
      const group = groups.find((g) => g.includes(n)) ?? [n];
      const title = named(group);
      const list = group.length > 1 ? hoverRows(title.split(' · ')[0], group.map((k) => timed[k]), { outside: true, show: showTime, colour: (k) => settings.tags.find((t) => t.key === k.tag)?.color }) : null;
      return pieces(from, Math.min(1440, Math.max(to, from + 15)), 360).map((p) => ({ ...p, ...(inner ? inward(p) : {}), hit: p, inner, outside: i.outside?.colour, past: to <= minutes, title, list }));
    });
  });
  const nudges = $derived(vault.items.filter((i) => i.time && i.nudge).map((i) => ({ ...pointAt(minutesOf(i.time!)), title: `${showTime(i.time)} ${i.title}` })));
  /** What the pointer is on (report 30 Nov 23.56): named under the time instead of the date. */
  let hint = $state<string | null>(null);
  const rituals = $derived(vault.items.filter((i) => i.time && i.ritual).map((i) => ({ ...pointAt(minutesOf(i.time!)), title: `${showTime(i.time)} ${i.title}` })));
  /** Nudges and rituals at the same minute share one hover: "9.00 PM Close the day · Start December". */
  const moments = $derived.by(() => {
    const at = new Map<string, { x: number; y: number; title: string; ritual: boolean }>();
    for (const i of vault.items.filter((i) => i.time && (i.nudge || i.ritual))) {
      const had = at.get(i.time!);
      at.set(i.time!, had ? { ...had, title: `${had.title} · ${i.title}`, ritual: had.ritual || !!i.ritual } : { ...pointAt(minutesOf(i.time!)), title: `${showTime(i.time)} ${i.title}`, ritual: !!i.ritual });
    }
    return [...at.values()];
  });
  /** The mark the pointer is on, lit up (3 Dec: hovering a mark showed nothing on the mark itself). */
  let hot = $state<string | null>(null);
  let face = $state<HTMLButtonElement>();
  const hotMoment = $derived(moments.find((m) => m.title === hot) ?? null);
  const sun = $derived(pointAt(minutes));

  // Seconds: the inner ring (a smaller diamond) drawn as a dash of the right length.
  const INNER = CORNERS.map(([x, y]) => [120 + (x - 120) * 0.88, 120 + (y - 120) * 0.88]);
  const innerPoints = INNER.map((p) => p.join(',')).join(' ');
  const secondsLit = $derived((clock.second / 60) * 100);

  // The little scene in the bottom corner: the sun's height (or the moon).
  const sunY = $derived(196 - Math.max(-0.4, Math.min(1, sunHeight(minutes))) * 22);

  // Focus.
  const focus = pageCtx.focus;
  const timing = $derived(isActive(focus.state));
  const fs = $derived(focus.state);
  const lit = $derived.by(() => {
    if (!timing) return 0;
    const whole = fs.phase === 'break' ? breakMinutes(fs.session) * 60_000 : fs.mode === 'stopwatch' ? 3_600_000 : fs.minutes * 60_000;
    const part = fs.mode === 'stopwatch' && fs.phase !== 'break' ? focus.shown % 3_600_000 : focus.shown;
    return Math.max(0, Math.min(100, (part / whole) * 100));
  });
  const focusLine = $derived.by(() => {
    const word = fs.phase === 'break' ? 'break left' : fs.phase === 'paused' ? 'paused' : fs.mode === 'stopwatch' ? 'so far' : 'left';
    const what = fs.phase === 'break' ? '' : fs.mode === 'timer' ? 'Timer' : fs.mode === 'stopwatch' ? 'Stopwatch' : 'Focus';
    return [word, what].filter(Boolean).join(' · ');
  });
  // Compact: the clock is the way back to Full, always (the Focus key does Focus there).
  // Full: during a session it opens and closes the timer's card, otherwise the calendar view, which a second
  // click closes (Chiesa 3 Dec 14.19, like the Home cards). Roles (B5.5): nobody filling one, the click does nothing.
  const open = () => (onopen ? onopen() : timing ? pageCtx.role('timer')?.toggle() : pageCtx.role('calendar-view')?.toggle());
</script>

<button bind:this={face} class="clock" class:compact class:timing class:pausing={fs.phase === 'paused'} class:resting={fs.phase === 'break'} class:night data-hit="diamond"
  style:--s="{size}px" style:--k={size / 240} onclick={open} title={label ?? (timing ? 'Focus' : 'Calendar')}>
  <svg viewBox="0 0 240 240" aria-hidden="true">
    <defs>
      <clipPath id={scene}><rect x="90" y="150" width="60" height="47" /></clipPath>
    </defs>
    <polygon class="face" points="120,4 236,120 120,236 4,120" />
    {#if timing}
      <polygon class="track" points="120,12 228,120 120,228 12,120" />
      <polygon class="left" points="120,12 228,120 120,228 12,120" pathLength="100" stroke-dasharray="{lit} 100" />
    {:else}
      <!-- the horizon scene -->
      <g clip-path="url(#{scene})">
        {#if night}
          <circle class="moon" cx="120" cy="178" r="8" />
          <circle class="moon-cut" cx="124" cy="175" r="7" />
          <circle class="star" cx="100" cy="166" r="1.3" /><circle class="star" cx="140" cy="172" r="1.3" /><circle class="star" cx="106" cy="186" r="1" />
        {:else}
          <circle class="sun" class:low={sunHeight(minutes) < 0.35} cx="120" cy={sunY} r="10" />
        {/if}
      </g>
      <line class="horizon" x1="98" y1="197" x2="142" y2="197" />

      <polygon class="track" points="120,12 228,120 120,228 12,120" />
      {#each gone as p}<line {...p} stroke={skyAt(p.at)} class="gone" />{/each}
      {#each blocks as b}<line x1={b.x1} y1={b.y1} x2={b.x2} y2={b.y2} class="block" class:inner={b.inner} class:outside={!!b.outside} style:--c={b.outside} class:past={b.past} class:hot={hot === b.title} />{/each}
      {#if hotMoment}<circle class="halo" class:ritual-halo={hotMoment.ritual} cx={hotMoment.x} cy={hotMoment.y} r="11" />{/if}
      {#each nudges as n}<circle class="nudge" cx={n.x} cy={n.y} r="3.5" />{/each}
      {#each rituals as r}<rect class="ritual" x={r.x - 5} y={r.y - 5} width="10" height="10" rx="2" transform="rotate(45 {r.x} {r.y})" />{/each}
      <!-- Wide invisible areas over the marks, so a hover finds them and names them. -->
      <!-- On the outer band for every lane, so things at the same time are one wide target. -->
      {#each blocks as b}<line role="presentation" x1={b.hit.x1} y1={b.hit.y1} x2={b.hit.x2} y2={b.hit.y2} class="hit" use:tipList={b.list ? { list: () => b.list, now: true, beside: true, anchor: () => face, key: b.title } : null} onpointerenter={() => { hot = b.title; hint = b.list ? null : b.title; }} onpointerleave={() => (hint = hot = null)} />{/each}
      {#each moments as m}<circle role="presentation" cx={m.x} cy={m.y} r="10" class="hit" onpointerenter={() => (hint = hot = m.title)} onpointerleave={() => (hint = hot = null)} />{/each}
      <circle class="now" cx={sun.x} cy={sun.y} r="7" />

      <polygon class="sec-track" points={innerPoints} />
      <polygon class="sec" points={innerPoints} pathLength="100" stroke-dasharray="{secondsLit} 100" />
    {/if}
  </svg>
  <div class="reading">
    {#if timing}
      <span class="time count">{clockText(focus.shown)}</span>
      <span class="focusline">{focusLine}</span>
      <span class="date">{reading.time}{reading.half ? ` ${reading.half}` : ''}</span>
    {:else}
      <span class="time" class:long={reading.time.length > 4}>{reading.time}<span class="side"><i>:{String(clock.second).padStart(2, '0')}</i>{#if reading.half}<small>{reading.half}</small>{/if}</span></span>
      <span class="date" class:hint={!!hint}>{hint ?? date}</span>
    {/if}
  </div>
</button>

<style>
  .clock { position: relative; width: var(--s); height: var(--s); padding: 0; border: none; background: none; cursor: pointer; color: inherit; transition: transform var(--press-out) var(--ease-press); }
  svg { position: absolute; inset: 0; width: 100%; height: 100%; filter: drop-shadow(0 8px 12px color-mix(in srgb, var(--shadow-tint) 14%, transparent)); transition: filter var(--motion-base) ease; }
  .face { fill: var(--bg-surface); stroke: var(--line-soft); stroke-linejoin: round; stroke-width: 6; transition: stroke var(--motion-base) ease; }
  /* Hover (3 Dec): the frame takes a sky tint and the shadow deepens, nothing moves (you may be
     aiming at a mark on the ring). Press: the whole clock gives a little. */
  .clock:hover svg { filter: drop-shadow(0 12px 22px color-mix(in srgb, var(--shadow-tint) 24%, transparent)); }
  .clock:hover .face { stroke: color-mix(in srgb, var(--accent-sky) 45%, var(--line-soft)); }
  .clock:active { transform: scale(var(--press-scale)); transition-duration: var(--press-in); }
  /* A mark under the pointer (an event, Close the day, a nudge) answers: thicker and sky, with a halo. */
  .block { transition: stroke var(--motion-fast) ease, stroke-width var(--motion-fast) var(--ease-press); }
  .block.hot { stroke: var(--accent-sky-deep); stroke-width: 12; }
  .halo { fill: color-mix(in srgb, var(--accent-sky) 22%, transparent); stroke: var(--accent-sky); stroke-width: 1.5; transform-box: fill-box; transform-origin: center; animation: halo var(--motion-base) var(--ease-press); }
  .halo.ritual-halo { fill: color-mix(in srgb, var(--ritual-purple) 22%, transparent); stroke: var(--ritual-purple); }
  @keyframes halo { from { transform: scale(0.5); opacity: 0; } }
  .track { fill: none; stroke: var(--surface-sunken); stroke-width: 4; stroke-linejoin: round; }
  .gone { stroke-width: 4; stroke-linecap: round; }
  .block { stroke: var(--ink-primary); stroke-width: 8; stroke-linecap: round; }
  .block.past { stroke: var(--line-strong); }
  .block.inner { stroke-width: 5; }
  .block.outside { stroke: color-mix(in srgb, var(--c), var(--text-strong) var(--tag-lift)); stroke-width: 4; opacity: 0.75; }
  .block.outside.past { stroke: var(--line-strong); }
  .block.inner.hot { stroke-width: 7; }
  .nudge { fill: var(--bg-surface); stroke: var(--accent-sky); stroke-width: 2; }
  .hit { fill: transparent; stroke: transparent; stroke-width: 24; pointer-events: all; }
  .date.hint { max-width: calc(var(--k) * 150px); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--accent-sky-deep); }
  .ritual { fill: var(--ritual-purple); stroke: var(--bg-surface); stroke-width: 1.5; }
  .now { fill: var(--special-gold); stroke: var(--bg-surface); stroke-width: 2.5; filter: drop-shadow(0 1px 2px color-mix(in srgb, var(--shadow-tint) 30%, transparent)); }
  .night .now { fill: var(--ritual-200); }
  .sec-track { fill: none; stroke: var(--surface-sunken); stroke-width: 1.5; stroke-linejoin: round; }
  .sec { fill: none; stroke: color-mix(in srgb, var(--accent-sky) 55%, transparent); stroke-width: 1.5; stroke-linejoin: round; stroke-linecap: round; }
  .sun { fill: var(--sun-warm); }
  .sun.low { fill: var(--sun-low); }
  .moon { fill: var(--ritual-200); }
  .moon-cut { fill: var(--bg-surface); }
  .star { fill: var(--ritual-300); }
  .horizon { stroke: var(--sand); stroke-width: 2; stroke-linecap: round; }
  .night .horizon { stroke: var(--ritual-250); }

  .reading { position: absolute; inset: 0; pointer-events: none; display: grid; place-content: center; justify-items: center; gap: calc(var(--k) * 2px); padding-bottom: calc(var(--k) * 10px); }
  .time { display: flex; align-items: center; font: 200 calc(var(--k) * 46px) / 1 var(--font-title); letter-spacing: 0.5px; margin-left: calc(var(--k) * 12px); }
  /* 10.00–12.59: four digits; smaller and centred so the seconds stay inside the frame (report 28 Nov 00.08). */
  .time.long { font-size: calc(var(--k) * 42px); margin-left: calc(var(--k) * 6px); }
  .side { display: grid; margin-left: calc(var(--k) * 5px); line-height: 1.1; }
  .side i { font: 400 calc(var(--k) * 12px) var(--font-title); font-style: normal; color: var(--ink-placeholder); font-variant-numeric: tabular-nums; }
  .side small { font: 500 calc(var(--k) * 13px) var(--font-title); }
  .date { font: 600 calc(var(--k) * 13px) var(--font-text); color: var(--ink-secondary); }
  .left { fill: none; stroke: var(--accent-sky); stroke-width: 4; stroke-linejoin: round; stroke-linecap: round; transition: stroke-dasharray 1s linear; }
  .count { font-weight: 200; font-variant-numeric: tabular-nums; margin-left: 0; }
  .focusline { font: 700 calc(var(--k) * 12px) var(--font-text); color: var(--accent-sky-deep); white-space: nowrap; }
  .pausing .count, .pausing .focusline { color: var(--ink-secondary); }
  .pausing .left { stroke: color-mix(in srgb, var(--accent-sky) 45%, var(--surface-card)); }
  .resting .left { stroke: var(--ritual-purple); }
  .resting .focusline { color: var(--ritual-purple); }
  /* Compact's small clock (2 Dec): the time only, so nothing shrinks under 12 px. */
  .compact .date, .compact .side, .compact .focusline { display: none; }
  .compact .time { font-weight: 300; font-size: calc(var(--k) * 58px); margin-left: 0; }
</style>
