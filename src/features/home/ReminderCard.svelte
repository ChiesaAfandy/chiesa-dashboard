<script lang="ts">
  import { showTime } from '../../core/rules/showtime.svelte';
  import Icon from '../../ui/Icon.svelte';
  // The reminder card, top right (Figma "Home · reminder, class in 15
  // minutes"): what, how soon, Snooze 5 min · Open Day. A Windows
  // notification goes out at the same moment (state/reminders.svelte.ts).
  import { pageCtx } from '../shell/context.svelte';
  import { inWords } from '../../core/rules/reminders';
  import { clock } from '../../state/clock.svelte';
  import { dismissReminder, reminders, snooze, SNOOZE_MINUTES } from '../../state/reminders.svelte';
  import { tagOf } from '../../state/settings.svelte';

  const due = $derived(reminders.card);
  const starts = $derived(due ? new Date(due.starts).toTimeString().slice(0, 5) : '');
  const soon = $derived(due ? inWords(due.starts - clock.now.getTime()) : '');

  // "Open Day" opens where the item lives: today on the day page, else the calendar view's list (roles, B3).
  // Nobody filling either: the button isn't there.
  const dayPage = $derived(pageCtx.role('day-page'));
  const calendarView = $derived(pageCtx.role('calendar-view'));
  const canOpen = $derived(!!dayPage || !!calendarView?.list);
  function openDay() {
    dismissReminder();
    if (dayPage) dayPage.open();
    else calendarView?.list?.();
  }
</script>

{#if due}
  <section class="reminder" data-hit data-neutral role="alert" aria-label="Reminder">
    <button class="x" onclick={dismissReminder} aria-label="Dismiss"><Icon name="x" size={13} weight="bold" /></button>
    <h2>{due.item.title} · {soon}</h2>
    <p class="label-s">{showTime(due.item.time)}{due.item.tag ? ` · ${tagOf(due.item.tag)?.short ?? due.item.tag}` : ''}. Starts at {starts}.</p>
    <div class="row">
      <button onclick={snooze}>Snooze {SNOOZE_MINUTES} min</button>
      {#if canOpen}<button class="fill" onclick={openDay}>Open Day</button>{/if}
    </div>
  </section>
{/if}

<style>
  .reminder {
    position: absolute;
    right: 40px;
    top: 40px;
    width: 380px;
    padding: 18px 20px;
    background: var(--journal-paper);
    border: 1px solid var(--journal-border);
    border-radius: var(--radius-glass);
    box-shadow: var(--shadow-panel);
    animation: rise var(--motion-base) ease-out;
    z-index: 50;
  }
  h2 { margin: 0 22px 6px 0; font: 600 18px var(--font-text); color: var(--ink-primary); }
  p { margin: 0 0 12px; color: var(--ink-secondary); }
  .row { display: flex; gap: 8px; }
  button { height: 30px; padding: 0 14px; border: 1px solid var(--line-default); border-radius: 8px; background: var(--bg-surface); cursor: pointer; font: 700 13px var(--font-text); color: var(--accent-sky-deep); }
  button:hover { border-color: var(--accent-sky); }
  .fill { color: var(--ink-on-fill); background: var(--accent-sky); border-color: var(--accent-sky); }
  .x { position: absolute; right: 10px; top: 10px; width: 28px; height: 28px; padding: 0; border: none; background: none; color: var(--ink-secondary); font-size: 13px; }
</style>
