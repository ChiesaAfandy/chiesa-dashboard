<script lang="ts">
  // The evening drawer under the Today card: the way into Close the day.
  // Purple from 21:00, red when late, lilac once closed. Hidden by day.
  import { currentEvening } from '../../state/evening.svelte';
  import { ui } from '../../state/ui.svelte';
  import { monthName, shortDate } from '../../core/rules/time';
  import { journal } from '../../state/journal.svelte';

  const evening = $derived(currentEvening());

  const text = $derived.by(() => {
    switch (evening.kind) {
      case 'close': return { title: 'Time to close the day', sub: 'Four short steps · sets up tomorrow' };
      case 'late': return { title: "It's late · close the day", sub: 'Two minutes, then sleep' };
      case 'yesterday': return { title: `${shortDate(evening.date!)} is still open`, sub: 'Close it now · late' };
      case 'quiet': {
        const n = evening.dates!.length;
        return { title: n >= 3 ? 'Welcome back' : `${n} quiet ${n === 1 ? 'day' : 'days'}`, sub: 'A line for each, or skip · nothing is lost' };
      }
      case 'month': return { title: `Plan ${monthName(evening.month!, journal.today)}`, sub: 'Month start · three short steps' };
      case 'closed': return { title: 'Day closed', sub: "Tomorrow's Top 3 is ready. Good night." };
      default: return null;
    }
  });

  function start() {
    if (evening.kind === 'quiet') ui.ritual = { id: 'catchUp', dates: evening.dates };
    else if (evening.kind === 'month') ui.ritual = { id: 'monthStart', date: `${evening.month}-01` };
    else if (evening.kind !== 'closed') ui.ritual = { id: 'closeDay', date: evening.date };
    ui.panel = null;
  }
</script>

{#if text && !ui.adding}
  <div class="drawer {evening.kind}" data-hit>
    <span class="mark" aria-hidden="true"></span>
    <div class="words">
      <p class="label-m">{text.title}</p>
      <p class="label-s sub">{text.sub}</p>
    </div>
    {#if evening.kind !== 'closed'}
      <button class="label-m" onclick={start}>{evening.kind === 'quiet' ? 'Catch up' : evening.kind === 'month' ? 'Plan' : 'Start'} ›</button>
    {/if}
  </div>
{/if}

<style>
  .drawer {
    --tone: var(--ritual-purple);
    --soft: var(--ritual-soft);
    --deep: var(--ritual-deep);
    display: flex;
    align-items: center;
    gap: 14px;
    margin: -12px 8px 0;
    padding: 22px 14px 10px 18px;
    background: var(--soft);
    border: 1px solid var(--tone);
    border-top: none;
    border-radius: 0 0 var(--radius-paper) var(--radius-paper);
    animation: slide var(--motion-base) ease-out;
  }
  .late, .yesterday { --tone: var(--signal-red); --soft: var(--signal-red-soft); --deep: var(--signal-red); }
  .closed { --tone: var(--journal-border); }
  .mark { width: 12px; height: 12px; flex: none; transform: rotate(45deg); background: var(--tone); border-radius: 2px; }
  .closed .mark { background: var(--ritual-purple); }
  .words { flex: 1; }
  p { margin: 0; color: var(--deep); }
  .sub { color: var(--ink-secondary); }
  button { height: 32px; padding: 0 16px; color: var(--ink-on-fill); background: var(--tone); border: none; border-radius: var(--radius-button); cursor: pointer; }
  button:hover { box-shadow: var(--shadow-card); }
  @keyframes slide { from { opacity: 0; transform: translateY(-8px); } }
</style>
