<script lang="ts">
  import { showTime } from '../../../core/rules/showtime.svelte';
  import Mark from '../../../ui/Mark.svelte';
  // The Journal's part of Settings (Figma "Settings · rituals, tags,
  // notifications"): when the evening ritual starts, when a day is late, the
  // close-the-day pop-up, and the key of signs.
  import type { SlotProps } from '../../../core/modules';

  let { ctx }: SlotProps = $props();
  const prefs = $derived(ctx.prefs);
  const shared = $derived(prefs.shared);

  /** "9:5" or "09.05" → "09:05"; anything else puts the old time back. */
  function setTime(key: 'closeFrom' | 'lateAfter', field: HTMLInputElement) {
    const m = /^(\d{1,2})[:.](\d{1,2})$/.exec(field.value.trim());
    if (m && Number(m[1]) < 24 && Number(m[2]) < 60) {
      const time = `${m[1].padStart(2, '0')}:${m[2].padStart(2, '0')}`;
      field.value = time;
      void prefs.update((s) => void (s.clock[key] = time));
    } else {
      field.value = shared.clock[key];
    }
  }
</script>

<p class="group">Journal</p>
<div class="row">
  <span class="name">Close-the-day reminder<small>From here Home offers Close the day</small></span>
  <input class="time" value={shared.clock.closeFrom} maxlength="5" placeholder="hh:mm" onchange={(e) => setTime('closeFrom', e.currentTarget)} aria-label="Close-the-day time" />
</div>
<div class="row">
  <span class="name">Day is late at<small>An open day turns red after this</small></span>
  <input class="time" value={shared.clock.lateAfter} maxlength="5" placeholder="hh:mm" onchange={(e) => setTime('lateAfter', e.currentTarget)} aria-label="Day is late at" />
</div>
<div class="row">
  <span class="name">Close-the-day pop-up<small>A Windows notification at that time, if the day is still open</small></span>
  <button class="value" onclick={() => void prefs.update((s) => void (s.reminders.closeDay = !s.reminders.closeDay))}>
    {shared.reminders.closeDay ? `On · ${showTime(shared.clock.closeFrom)}` : 'Off'}
  </button>
</div>
<div class="row">
  <span class="name">Key (signifiers)</span>
  <span class="value plain marks">{#each [['task', 'task'], ['event', 'event'], ['note', 'note'], ['mood', 'mood'], ['moved', 'moved'], ['focus', 'focus']] as [m, name]}<span><Mark mark={m} size={12} /> {name}</span>{/each}</span>
</div>
