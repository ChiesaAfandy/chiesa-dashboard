<script lang="ts">
  // The chip next to the clock: the next event today, and how soon.
  import { log } from '../../core/format/day';
  import { clock } from '../../state/clock.svelte';
  import { journal } from '../../state/journal.svelte';

  const minutesOf = (time: string) => Number(time.split('.')[0]) * 60 + Number(time.split('.')[1]);

  const next = $derived.by(() => {
    const doc = journal.days[journal.today];
    if (!doc) return null;
    const nowMinutes = clock.now.getHours() * 60 + clock.now.getMinutes();
    const upcoming = log(doc)
      .map((e) => e.entry)
      .filter((e) => e.mark === 'event' && e.time && minutesOf(e.time) >= nowMinutes)
      .sort((a, b) => minutesOf(a.time!) - minutesOf(b.time!))[0];
    if (!upcoming) return null;
    const wait = minutesOf(upcoming.time!) - nowMinutes;
    const soon = wait < 60 ? `in ${wait} min` : `in ${Math.floor(wait / 60)} h ${wait % 60 ? `${wait % 60} min` : ''}`;
    return { time: upcoming.time!, text: upcoming.text, soon: wait === 0 ? 'now' : soon.trim() };
  });
</script>

{#if next}
  <div class="chip label-m" data-hit>
    <span class="dot"></span>
    <b>{next.time}</b>
    <span class="text">{next.text}</span>
    <span class="soon label-s">{next.soon}</span>
  </div>
{/if}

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
  }
  .dot { width: 9px; height: 9px; transform: rotate(45deg); background: var(--accent-sky); border-radius: 2px; }
  .text { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 500; }
  .soon { color: var(--accent-sky-deep); white-space: nowrap; }
</style>
