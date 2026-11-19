<script lang="ts">
  // The Today drawer (Figma "Today · drawer"): a strip that slides out from
  // under the Today card when a ritual is due. Purple; red when late; soft
  // once the day is closed. Hidden by day.
  import type { SlotProps } from '../../../core/modules';
  import { counts } from '../../../core/format/day';
  import { monthName, shortDate } from '../../../core/rules/time';
  import { currentEvening } from '../evening.svelte';

  let { ctx }: SlotProps = $props();

  const evening = $derived(currentEvening(ctx));
  const doc = $derived(ctx.day(ctx.today));
  const open = $derived(doc ? counts(doc).open : 0);

  const text = $derived.by(() => {
    switch (evening.kind) {
      case 'close': return { icon: '☾', title: 'Close the day', sub: `${open} open · about 2 min` };
      case 'late': return { icon: '☾', title: 'Close the day', sub: `it's late · ${open} open` };
      case 'yesterday': return { icon: '☾', title: 'Close yesterday', sub: `${shortDate(evening.date!)} · still open` };
      case 'quiet': {
        const n = evening.dates!.length;
        return { icon: n >= 3 ? '✦' : '·', title: n >= 3 ? 'Welcome back' : `${n} quiet ${n === 1 ? 'day' : 'days'}`, sub: 'one line each, or skip · nothing resets' };
      }
      case 'month': return { icon: '✦', title: `Plan ${monthName(evening.month!, ctx.today).split(' ')[0]}`, sub: 'Month start · about a minute' };
      case 'closed': return { icon: '✓', title: 'Day closed', sub: "tomorrow's top 3 is ready · good night" };
      default: return null;
    }
  });

  function start() {
    if (evening.kind === 'quiet') ctx.view.ritual = { id: 'catchUp', dates: evening.dates };
    else if (evening.kind === 'month') ctx.view.ritual = { id: 'monthStart', date: `${evening.month}-01` };
    else if (evening.kind !== 'closed') ctx.view.ritual = { id: 'closeDay', date: evening.date };
    ctx.view.panel = null;
    ctx.view.quick = null;
  }
</script>

{#if text && !ctx.view.adding && ctx.view.quick === null && !ctx.view.ritual && !ctx.view.panel}
  <button class="drawer {evening.kind}" data-hit onclick={start} disabled={evening.kind === 'closed'}>
    <span class="icon" aria-hidden="true"><span>{text.icon}</span></span>
    <b>{text.title}</b>
    <span class="sub">{text.sub}</span>
    {#if evening.kind !== 'closed'}<span class="go" aria-hidden="true">›</span>{/if}
  </button>
{/if}

<style>
  .drawer {
    --tone: var(--ritual-purple);
    --soft: var(--ritual-soft);
    display: flex;
    align-items: center;
    gap: 10px;
    width: calc(100% - 16px);
    margin: -12px 8px 0;
    padding: 20px 18px 10px 16px;
    background: var(--soft);
    border: 1px solid color-mix(in srgb, var(--tone) 55%, transparent);
    border-top: none;
    border-radius: 0 0 var(--radius-paper) var(--radius-paper);
    cursor: pointer;
    text-align: left;
    color: var(--ink-primary);
    animation: slide var(--motion-base) ease-out;
  }
  .drawer:hover:not(:disabled) { box-shadow: var(--shadow-card); }
  .drawer:disabled { cursor: default; }
  .late, .yesterday { --tone: var(--signal-red); --soft: var(--signal-red-soft); }
  .icon { position: relative; width: 24px; height: 24px; display: grid; place-items: center; flex: none; }
  .icon::before { content: ''; position: absolute; inset: 3.5px; transform: rotate(45deg); background: var(--tone); border-radius: 3px; }
  .icon span { position: relative; color: var(--ink-on-fill); font: 700 12px/1 var(--font-text); }
  b { font: 700 14px var(--font-text); }
  .sub { flex: 1; font: 500 12px var(--font-text); color: var(--ink-secondary); }
  .go { font: 600 16px var(--font-text); color: var(--ink-primary); }
  @keyframes slide { from { opacity: 0; transform: translateY(-8px); } }
</style>
