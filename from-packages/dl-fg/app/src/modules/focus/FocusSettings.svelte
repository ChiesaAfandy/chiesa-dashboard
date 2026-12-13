<script lang="ts">
  // Focus's part of Settings: the daily goal (the Focus card's diamonds) and
  // whether a break brings a little reminder.
  import type { SlotProps } from '../../core/modules';

  let { ctx }: SlotProps = $props();
  const prefs = $derived(ctx.prefs);
  const goal = $derived(prefs.shared.focus.goal);
  const setGoal = (to: number) => void prefs.update((s) => void (s.focus.goal = Math.max(1, Math.min(12, to))));
</script>

<p class="group">Focus</p>
<div class="row">
  <span class="name">Daily goal<small>Sessions a day; the Focus card's diamonds fill up to it</small></span>
  <span class="step">
    <button class="value" onclick={() => setGoal(goal - 1)} aria-label="One less">−</button>
    <b>{goal} sessions</b>
    <button class="value" onclick={() => setGoal(goal + 1)} aria-label="One more">+</button>
  </span>
</div>
<div class="row">
  <span class="name">Breaks<small>Sessions with a short break after each (a long one after 4); off: a plain countdown</small></span>
  <button class="value" onclick={() => void prefs.update((s) => void (s.focus.breaks = !s.focus.breaks))}>{prefs.shared.focus.breaks ? 'On' : 'Off'}</button>
</div>
<div class="row">
  <span class="name">Break reminders<small>Each break shows one of your little reminders (Notifications)</small></span>
  <button class="value" onclick={() => void prefs.update((s) => void (s.focus.breakNudges = !s.focus.breakNudges))}>{prefs.shared.focus.breakNudges ? 'On' : 'Off'}</button>
</div>

<style>
  .step { display: inline-flex; align-items: center; gap: 10px; }
  .step b { min-width: 86px; text-align: center; font: 600 14px var(--font-text); }
  .step .value { min-width: 32px; }
</style>
