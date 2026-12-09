<script lang="ts">
  import Icon from '../../ui/Icon.svelte';
  // The Calendar's date: a soft sky diamond with the day number (Figma 117–121).
  // Today is filled sky, the picked day has a deeper ring, a closed day gets a
  // small purple ✓ (the Journal's Close the day).
  let {
    num,
    size = 30,
    today = false,
    picked = false,
    closed = false,
    tight = false,
    dim = false,
    shade = 0,
  }: {
    num: string | number;
    size?: number;
    today?: boolean;
    picked?: boolean;
    closed?: boolean;
    /** In a grid of dates (the small months): the ✓ sits on the diamond's corner, never over the next day (report 9 Dec 09.44). */
    tight?: boolean;
    dim?: boolean;
    /** Activity: 0 (none) … 4 (busy), the diamond gets deeper sky. */
    shade?: number;
  } = $props();
</script>

<span class="mark shade-{shade}" class:today class:picked class:dim class:tight class:closed style:--s="{size}px">
  <span class="num">{num}</span>
  {#if closed}<span class="check" title="Day closed"><Icon name="check" size={12} weight="bold" /></span>{/if}
</span>

<style>
  .mark { position: relative; display: inline-grid; place-items: center; width: calc(var(--s) * 1.15); height: calc(var(--s) * 1.15); flex: none; }
  .mark::before {
    content: '';
    position: absolute;
    width: calc(var(--s) * 0.8);
    height: calc(var(--s) * 0.8);
    transform: rotate(45deg);
    border-radius: calc(var(--s) * 0.16);
    background: var(--accent-sky-soft);
    border: 1px solid var(--heat-edge);
  }
  .num { position: relative; font: 700 max(var(--type-label), calc(var(--s) * 0.42)) / 1 var(--font-text); color: var(--ink-primary); }
  .dim .num { color: var(--ink-placeholder); }
  .today::before { background: var(--accent-sky); border-color: var(--accent-sky); }
  .today .num { color: var(--ink-on-fill); font-weight: 800; }
  .picked::before { border: 2px solid var(--accent-sky-deep); }
  .shade-1::before { background: var(--heat-1); }
  .shade-2::before { background: var(--heat-2); }
  .shade-3::before { background: var(--heat-3); }
  .shade-4::before { background: var(--heat-4); border-color: var(--heat-4); }
  .shade-4 .num { color: var(--ink-on-fill); }
  /* Beside the diamond, never over the number (report 30 Nov 10.57: it hid "26"), and with its own room so it
     never lies on the next word either (report 9 Dec 14.35: "✓Thursday", "✓Mon"). */
  .closed:not(.tight) { margin-right: 14px; }
  .check {
    position: absolute;
    left: calc(100% - 2px);
    top: 50%;
    transform: translateY(-50%);
    width: 16px;
    height: 16px;
    display: grid;
    place-items: center;
    border-radius: 50%;
    background: var(--ritual-purple);
    font: 900 var(--type-label)/1 var(--font-text);
    color: var(--ink-on-fill);
  }
  .tight .check { left: auto; right: -4px; top: -4px; transform: none; width: 15px; height: 15px; box-shadow: 0 0 0 2px var(--bg-surface); }
</style>
