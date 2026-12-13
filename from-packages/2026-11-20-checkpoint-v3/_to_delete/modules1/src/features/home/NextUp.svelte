<script lang="ts">
  // The chip next to the clock: the next timed thing today (from any
  // module's dated items), and how soon. A click opens the Timeline peek
  // when a module has one, else the Calendar's Agenda.
  import { loaded, pageCtx } from '../../boot.svelte';
  import { clock } from '../../state/clock.svelte';
  import { vault } from '../../state/vault.svelte';
  import { settings } from '../../state/settings.svelte';
  import { ui } from '../../state/ui.svelte';
  import { minutesOf } from '../../core/rules/time';
  import { snoozedFor } from '../../state/reminders.svelte';

  // Minutes on the journal day's own scale: 01.30 comes after 23.30, because
  // the day runs until 04:00.
  const dayMinutes = (minutes: number) => minutes + (minutes < minutesOf(settings.clock.dayStartsAt) ? 24 * 60 : 0);
  const timeOf = (time: string) => dayMinutes(minutesOf(time));

  const next = $derived.by(() => {
    const nowMinutes = dayMinutes(clock.now.getHours() * 60 + clock.now.getMinutes());
    const upcoming = vault.items
      .filter((i) => i.kind === 'event' && i.time && timeOf(i.time) >= nowMinutes)
      .map((i) => ({ ...i, text: i.title }))
      .sort((a, b) => timeOf(a.time!) - timeOf(b.time!))[0];
    if (!upcoming) return null;
    const wait = timeOf(upcoming.time!) - nowMinutes;
    const soon = wait < 60 ? `in ${wait} min` : `in ${Math.floor(wait / 60)} h ${wait % 60 ? `${wait % 60} min` : ''}`;
    const back = snoozedFor(upcoming.text);
    const snoozed = back ? `snoozed · back ${new Date(back).toTimeString().slice(0, 5)}` : '';
    return { time: upcoming.time!, text: upcoming.text, soon: snoozed || (wait === 0 ? 'now' : soon.trim()), snoozed: !!snoozed };
  });

  function openRest() {
    const withTimeline = loaded.modules.find((m) => m.peeks.some((p) => p.id === 'timeline'));
    if (withTimeline) ui.quick = `${withTimeline.def.id}:timeline`;
    else pageCtx.open('calendar', 'agenda');
  }
</script>

<!-- The chip next to the clock. A click opens the quick view on Timeline. -->
<button class="chip label-m" data-hit onclick={openRest} title="Rest of today">
  <span class="dot"></span>
  {#if next}
    <b>{next.time}</b>
    <span class="text">{next.text}</span>
    <span class="soon label-s" class:snoozed={next.snoozed}>{next.soon}</span>
  {:else}
    <span class="text">Nothing else today</span>
    <span class="soon label-s">rest well</span>
  {/if}
</button>

<style>
  .chip {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    max-width: 420px;
    padding: 8px 16px 8px 12px;
    background: var(--bg-surface);
    border: 1px solid var(--line-soft);
    border-radius: 20px;
    box-shadow: var(--shadow-card);
    cursor: pointer;
    font: inherit;
    color: var(--ink-primary);
  }
  .chip:hover { border-color: var(--accent-sky); }
  .dot { width: 9px; height: 9px; transform: rotate(45deg); background: var(--accent-sky); border-radius: 2px; }
  .soon.snoozed { color: var(--ink-secondary); }
  .text { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 500; }
  .soon { color: var(--accent-sky-deep); white-space: nowrap; }
</style>
