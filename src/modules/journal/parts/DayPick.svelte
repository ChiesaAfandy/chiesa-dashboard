<script lang="ts">
  // Pick a day in a popover: the month as date diamonds with ‹ › to walk the months (1.4.0: the repeating
  // builder's Starts / Ends / the date of the year, and "Change day…" in Start the month).
  import { untrack } from 'svelte';
  import Popover from '../../../kit/Popover.svelte';
  import DateDiamonds from '../../../kit/DateDiamonds.svelte';
  import Icon from '../../../ui/Icon.svelte';
  import { dateOf, nextMonth } from '../../../core/rules/time';

  let { title, value, today, onpick, onclose, months }: {
    title: string;
    value?: string;
    today: string;
    onpick: (date: string) => void;
    onclose: () => void;
    /** Only these months can be shown (Start the month: just that month). */
    months?: [string, string];
  } = $props();
  // Opens on the picked day's month (or today's) and is then walked with ‹ ›; it doesn't follow later changes.
  let month = $state(untrack(() => (value ?? today).slice(0, 7)));
  const prev = (m: string) => { const d = dateOf(`${m}-01`); d.setMonth(d.getMonth() - 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; };
  const label = $derived(dateOf(`${month}-01`).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }));
</script>

<Popover {title} width={300} {onclose}>
  <div class="nav">
    <button aria-label="Month before" disabled={!!months && month <= months[0]} onclick={() => (month = prev(month))}><Icon name="caret-left" size={16} weight="bold" /></button>
    <span>{label}</span>
    <button aria-label="Month after" disabled={!!months && month >= months[1]} onclick={() => (month = nextMonth(`${month}-01`))}><Icon name="caret-right" size={16} weight="bold" /></button>
  </div>
  <DateDiamonds {month} {today} selected={value} size={32} onpick={(d) => { onpick(d); onclose(); }} />
</Popover>

<style>
  .nav { display: flex; align-items: center; gap: 6px; margin-bottom: 6px; }
  .nav span { flex: 1; text-align: center; font: 700 13px var(--font-text); color: var(--ink-primary); }
  .nav button { display: grid; place-items: center; width: 32px; height: 32px; padding: 0; border: 1px solid var(--line-default); border-radius: var(--radius-chip); background: var(--bg-surface); cursor: pointer; color: var(--ink-secondary); }
  .nav button:disabled { opacity: 0.4; cursor: default; }
</style>
