<script lang="ts">
  import { showTime } from '../../core/rules/showtime.svelte';
  // The chip beside the clock: the clock's caption. The ring shows today's
  // timed marks; this says the most pressing thing in words. Modules suggest
  // through the "what's next" role (the Journal: next event, Close the day, a Top 3 task);
  // the core shows the lowest rank, and a click opens what it came from.
  //
  // Little reminders (Settings → Notifications: "Drink some water"…) come only at
  // natural breaks (docs/09 C5/E7: interruptions cost least between tasks):
  // on a Focus break, for a minute right after you finish or change something,
  // and in turn while nothing is waiting. Never while a Focus session runs, and
  // never over events or Close the day (ranks.ts). A click on one puts the
  // reminders away for a while (at least 30 min) and shows what is next.
  import { fly } from 'svelte/transition';
  import type { NextUp } from '../../core/modules';
  import { pageCtx } from '../shell/context.svelte';
  import { clock } from '../../state/clock.svelte';
  import { device, settings } from '../../state/settings.svelte';
  import { NUDGE_ABOVE, RANK } from '../../core/rules/ranks';
  import { overlaps } from '../../core/rules/overlap';
  import { sameThing } from '../../core/rules/copies';
  import { ui } from '../../state/ui.svelte';

  // With no module suggesting anything (the Journal off), the chip still says
  // something, so putting a reminder away never leaves it empty.
  const ALL_CLEAR: NextUp = { rank: RANK.allClear, kind: 'quiet', text: 'All clear', side: 'nothing waiting', open: () => {} };
  const offered = $derived.by(() => {
    const all = pageCtx.roles('whats-next')(pageCtx); // lowest rank first
    // The same event twice (an outside one you also wrote into the journal) is one suggestion: yours (1.8.0).
    return all.filter((s) => !(s.kind === 'event' && s.outside && all.some((o) => o !== s && o.kind === 'event' && !o.outside && sameThing(o, s))));
  });
  const best = $derived(offered[0] ?? ALL_CLEAR);
  // Things at the same time (R12 D16): no cycling. The first one and "+n"; another module's
  // event at that time counts too, and then a click opens the Calendar's day, which lists them all.
  const elsewhere = $derived(best.kind === 'event' && best.time ? offered.filter((o) => o !== best && o.kind === 'event' && o.module !== best.module && overlaps(best, o)).length : 0);
  const more = $derived((best.also ?? 0) + elsewhere);
  // The calendar view's glance lists everything at that time.
  const calendarView = $derived(pageCtx.role('calendar-view'));
  const together = $derived(elsewhere > 0 && !!calendarView?.glance);

  const nudges = $derived(settings.reminders.nudges.map((n) => n.trim()).filter(Boolean));
  const minute = $derived(Math.floor(clock.now.getTime() / 60_000));
  let putAway = $state(-1); // the minute a little reminder was clicked away until
  // After a break reminder, the next one waits at least the Settings gap ("how often").
  let nextBreakNudge = $state(-1);
  $effect(() => {
    if (nudge?.gap) nextBreakNudge = nudge.until + Math.max(10, settings.reminders.nudgeEvery);
  });

  const nudge = $derived.by(() => {
    if (!nudges.length || minute < putAway) return null;
    const focus = pageCtx.focus.state;
    if (focus.phase === 'break' && settings.focus.breakNudges) return { text: nudges[focus.session % nudges.length], until: minute + Math.ceil(pageCtx.focus.shown / 60_000), gap: false }; // put away: for the rest of the break
    if (focus.phase === 'running') return null; // never in the middle of a session
    // Nothing waiting: a reminder in turn, a new one every 10 minutes.
    if (!best || best.rank >= RANK.quiet) return { text: nudges[Math.floor(minute / 10) % nudges.length], until: (Math.floor(minute / 10) + 1) * 10, gap: false };
    // A natural break: you just finished or changed something (a minute after it).
    const sinceChange = minute - Math.floor(ui.lastChange / 60_000);
    if (settings.reminders.nudgeEvery > 0 && best.rank > NUDGE_ABOVE && ui.lastChange && sinceChange <= 1 && minute >= nextBreakNudge)
      return { text: nudges[Math.floor(ui.lastChange / 60_000) % nudges.length], until: Math.floor(ui.lastChange / 60_000) + 2, gap: true };
    return null;
  });

  const shown = $derived(nudge ? { key: `n:${nudge.text}`, kind: 'nudge' as const } : best ? { key: `${best.kind}:${best.text}:${more}`, kind: best.kind } : null);
  const roll = $derived(device.reduceMotion ? 0 : 260);

  function onclick() {
    if (nudge) putAway = Math.max(nudge.until, minute + Math.max(30, settings.reminders.nudgeEvery));
    else if (together) calendarView?.glance?.();
    else if (best?.isOpen?.()) best.close?.(); // a second click closes what the first opened (3 Dec)
    else best?.open();
  }
</script>

{#if shown}
  <button class="chip label-m" data-hit data-module={nudge ? undefined : together ? calendarView?.module : best?.module} {onclick} title={nudge ? 'A little reminder · click to put it away' : 'What is next'}>
    {#key shown.key}
      <span class="line" in:fly={{ y: 14, duration: roll }} out:fly={{ y: -14, duration: roll }}>
        <span class="dot {shown.kind}"></span>
        {#if nudge}
          <span class="text">{nudge.text}</span>
          <span class="soon label-s nudge">a little reminder</span>
        {:else if best}
          {#if best.time}<b>{showTime(best.time)}</b>{/if}
          <span class="text">{best.text}</span>
          {#if more}<span class="more label-s" title="{more} more at the same time">+{more}</span>{/if}
          {#if best.side}<span class="soon label-s" class:muted={best.muted}>{best.side}</span>{/if}
        {/if}
      </span>
    {/key}
  </button>
{/if}

<style>
  .chip {
    display: inline-grid;
    max-width: 540px; /* up to the dock */
    padding: 8px 16px 8px 12px;
    overflow: hidden;
    background: var(--bg-surface);
    border: 1px solid var(--line-soft);
    border-radius: 20px;
    box-shadow: var(--shadow-card);
    cursor: pointer;
    font: inherit;
    color: var(--ink-primary);
    transition: transform var(--press-out) var(--ease-press), border-color var(--motion-fast) ease, box-shadow var(--motion-base) ease, background var(--motion-fast) ease;
  }
  /* Hover: sky edge, a faint sky wash and a deeper shadow. Press: it gives a little (3 Dec). */
  .chip:hover { border-color: var(--accent-sky); background: color-mix(in srgb, var(--accent-sky-soft) 45%, var(--bg-surface)); box-shadow: var(--shadow-glow); }
  .chip:active { transform: scale(var(--press-scale)); transition-duration: var(--press-in); }
  /* Old and new line share one cell, so one rolls up as the other comes in. */
  .line { grid-area: 1 / 1; display: inline-flex; align-items: center; gap: 8px; min-width: 0; }
  .dot { flex: none; width: 9px; height: 9px; transform: rotate(45deg); background: var(--accent-sky); border-radius: 2px; }
  .dot.ritual { background: var(--ritual-purple); }
  .dot.task { background: none; border: 1.5px solid var(--accent-sky); }
  .dot.quiet { background: var(--line-strong); }
  .dot.upcoming { background: none; border: 1.5px solid var(--accent-sky); border-radius: 50%; transform: none; }
  .dot.nudge { transform: none; border-radius: 50%; background: var(--accent-sky-soft); border: 1.5px solid var(--accent-sky); }
  .text { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 500; }
  .soon { color: var(--accent-sky-deep); white-space: nowrap; }
  .more { flex: none; padding: 1px 7px; border-radius: var(--radius-chip); background: var(--accent-sky-soft); color: var(--accent-sky-deep); font-weight: 800; }
  .soon.muted, .soon.nudge { color: var(--ink-secondary); }
</style>
