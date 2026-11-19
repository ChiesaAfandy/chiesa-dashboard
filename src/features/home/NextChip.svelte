<script lang="ts">
  // The chip beside the clock: the clock's caption. The ring shows today's
  // timed marks; this says the most pressing thing in words. Modules suggest
  // (api.home.next; the Journal: next event, Close the day, a Top 3 task);
  // the core shows the lowest rank, and a click opens what it came from.
  //
  // Little reminders (Settings → Notifications: "Drink some water"…) roll in
  // when nothing is waiting, and once in a while over the rest for a minute,
  // never over an event within the hour, and on every Focus break (Settings →
  // Focus). A click on one puts the reminders away for a while (at least 30
  // min) and shows what is next.
  import { fly } from 'svelte/transition';
  import type { NextUp } from '../../core/modules';
  import { loaded, pageCtx } from '../../boot.svelte';
  import { clock } from '../../state/clock.svelte';
  import { device, settings } from '../../state/settings.svelte';

  // With no module suggesting anything (the Journal off), the chip still says
  // something, so putting a reminder away never leaves it empty.
  const ALL_CLEAR: NextUp = { rank: 99, kind: 'quiet', text: 'All clear', side: 'nothing waiting', open: () => {} };
  const best = $derived(
    loaded.modules
      .flatMap((m) => m.nextSources)
      .map((suggest) => suggest(pageCtx))
      .filter((s) => s !== null)
      .sort((a, b) => a.rank - b.rank)[0] ?? ALL_CLEAR,
  );

  const nudges = $derived(settings.reminders.nudges.map((n) => n.trim()).filter(Boolean));
  const minute = $derived(Math.floor(clock.now.getTime() / 60_000));
  let putAway = $state(-1); // the minute a little reminder was clicked away until

  const nudge = $derived.by(() => {
    if (!nudges.length || minute < putAway) return null;
    const focus = pageCtx.focus.state;
    if (focus.phase === 'break' && settings.focus.breakNudges) return { text: nudges[focus.session % nudges.length], until: minute + Math.ceil(pageCtx.focus.shown / 60_000) }; // put away: for the rest of the break
    const every = settings.reminders.nudgeEvery;
    // Nothing waiting: a reminder in turn, a new one every 10 minutes.
    if (!best || best.rank >= 90) return { text: nudges[Math.floor(minute / 10) % nudges.length], until: (Math.floor(minute / 10) + 1) * 10 };
    // Once in a while over the rest, for one minute.
    if (every > 0 && best.rank > 10 && minute % every === 0) return { text: nudges[Math.floor(minute / every) % nudges.length], until: minute + 1 };
    return null;
  });

  const shown = $derived(nudge ? { key: `n:${nudge.text}`, kind: 'nudge' as const } : best ? { key: `${best.kind}:${best.text}`, kind: best.kind } : null);
  const roll = $derived(device.reduceMotion ? 0 : 260);

  function onclick() {
    if (nudge) putAway = Math.max(nudge.until, minute + Math.max(30, settings.reminders.nudgeEvery));
    else best?.open();
  }
</script>

{#if shown}
  <button class="chip label-m" data-hit {onclick} title={nudge ? 'A little reminder · click to put it away' : 'What is next'}>
    {#key shown.key}
      <span class="line" in:fly={{ y: 14, duration: roll }} out:fly={{ y: -14, duration: roll }}>
        <span class="dot {shown.kind}"></span>
        {#if nudge}
          <span class="text">{nudge.text}</span>
          <span class="soon label-s nudge">a little reminder</span>
        {:else if best}
          {#if best.time}<b>{best.time}</b>{/if}
          <span class="text">{best.text}</span>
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
  }
  .chip:hover { border-color: var(--accent-sky); }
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
  .soon.muted, .soon.nudge { color: var(--ink-secondary); }
</style>
