<script lang="ts">
  import { addDays, dateOf, isoDate, weekdayIndex } from '../core/dates';
  // A month as date diamonds (Monday first). Today is sky, the picked date
  // has a sky ring, a dot under a date means something is written there.

  let {
    month,
    today,
    dots = {},
    selected,
    size = 34,
    wide = false,
    onpick,
  }: {
    month: string;
    today: string;
    /** Lines per date; any number shows a dot. */
    dots?: Record<string, number>;
    selected?: string;
    size?: number;
    /** Spread the seven columns over the full width (Month page). */
    wide?: boolean;
    onpick: (date: string) => void;
  } = $props();

  const cells = $derived.by(() => {
    const first = `${month}-01`;
    const offset = weekdayIndex(dateOf(first)); // Monday = 0
    const start = addDays(first, -offset);
    const last = isoDate(new Date(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0, 12));
    const weeks = Math.ceil((offset + Number(last.slice(8))) / 7);
    return Array.from({ length: weeks * 7 }, (_, i) => addDays(start, i));
  });
</script>

<div class="grid" class:wide style:--size="{size}px" role="grid" aria-label="Dates">
  {#each ['M', 'T', 'W', 'T', 'F', 'S', 'S'] as day}<span class="weekday label-s">{day}</span>{/each}
  {#each cells as date (date)}
    {#if date.slice(0, 7) === month}
      <button class="date" class:today={date === today} class:selected={date === selected} class:past={date < today}
        onclick={() => onpick(date)} aria-label={date} aria-pressed={date === selected}>
        <span class="shape"></span>
        <span class="number">{Number(date.slice(8))}</span>
        {#if dots[date]}<span class="dots">{#each { length: Math.min(3, dots[date]) } as _}<i></i>{/each}</span>{/if}
      </button>
    {:else}
      <span></span>
    {/if}
  {/each}
</div>

<style>
  .grid { display: grid; grid-template-columns: repeat(7, var(--size)); gap: 2px 4px; justify-content: start; }
  .grid.wide { grid-template-columns: repeat(7, 1fr); justify-items: center; row-gap: 2px; }
  .weekday { text-align: center; color: var(--ink-secondary); }
  .date { position: relative; width: var(--size); height: calc(var(--size) + 6px); padding-bottom: 6px !important; padding: 0; border: none; background: none; cursor: pointer; display: grid; place-items: center; }
  .shape {
    position: absolute;
    left: 15%;
    top: calc(var(--size) * 0.15);
    width: 70%;
    height: calc(var(--size) * 0.7);
    transform: rotate(45deg);
    border-radius: 4px;
    background: var(--bg-surface);
    border: 1px solid var(--line-soft);
    transition: background var(--motion-fast), border-color var(--motion-fast), box-shadow var(--motion-fast), transform var(--press-out) var(--ease-press);
  }
  .date:active .shape { transform: rotate(45deg) scale(0.9); transition-duration: var(--press-in); }
  .number { position: relative; font: 600 calc(var(--size) * 0.36)/1 var(--font-text); color: var(--ink-primary); font-variant-numeric: tabular-nums; }
  .past .number { color: var(--ink-secondary); }
  .past .shape { background: color-mix(in srgb, var(--line-soft) 55%, transparent); }
  .date:hover .shape { border-color: var(--accent-sky); background: var(--accent-sky-soft); }
  .today .shape { background: var(--accent-sky); border-color: var(--accent-sky); }
  .today .number { color: var(--ink-on-fill); }
  .selected .shape { border: 2px solid var(--accent-sky-deep); box-shadow: var(--shadow-glow); }
  .dots { position: absolute; bottom: 0; display: flex; gap: 2px; }
  .dots i { width: 3px; height: 3px; border-radius: 50%; background: var(--accent-sky); }
  .date:focus-visible { box-shadow: none; }
  .date:focus-visible .shape { box-shadow: var(--focus-ring); }
</style>
