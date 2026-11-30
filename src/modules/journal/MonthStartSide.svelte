<script lang="ts">
  // "When you start December", beside the Start the month book: exactly what the button will do.
  import type { RitualProps } from '../../core/modules';
  import { monthName, shortDate } from '../../core/rules/time';
  import Icon from '../../ui/Icon.svelte';
  import { plural } from './closeDayDraft.svelte';
  import { monthSide } from './monthSide.svelte';

  let { ctx }: RitualProps = $props();
  const s = $derived(monthSide.summary);
  const word = (m: string) => monthName(m, ctx.today).split(' ')[0];
  const list = (items: string[]) => (items.length > 3 ? `${items.slice(0, 3).join(', ')} and ${items.length - 3} more` : items.join(', '));
</script>

{#if s}
  <section class="card" aria-label="When you start {word(s.month)}">
    <h2><i></i>When you start {word(s.month)}</h2>
    <p class="sub">What the Start {word(s.month)} button will do, all with one Undo</p>
    <ul>
      <li><span class="ic"><Icon name="check" size={16} weight="bold" /></span><span>{word(s.last)} is done
        <small>{[s.targets.reached ? `${plural(s.targets.reached, 'target')} reached` : '', s.targets.carried ? `${s.targets.carried} carried` : '', s.targets.dropped ? `${s.targets.dropped} dropped` : ''].filter(Boolean).join(' · ') || 'no open targets'}</small></span></li>
      {#if s.toMonth.length}<li><span class="ic"><Icon name="arrow-right" size={16} weight="bold" /></span><span>{plural(s.toMonth.length, 'line')} {s.toMonth.length === 1 ? 'goes' : 'go'} to {word(s.month)}<small>{list(s.toMonth)}</small></span></li>{/if}
      {#if s.days.length}<li><span class="ic"><Icon name="calendar-dots" size={16} weight="bold" /></span><span>{plural(s.days.length, 'line')} {s.days.length === 1 ? 'gets' : 'get'} a day<small>{list(s.days.map((d) => `${d.text} (${shortDate(d.date)})`))}</small></span></li>{/if}
      {#if s.later.length}<li><span class="ic"><Icon name="arrow-right" size={16} weight="bold" /></span><span>{plural(s.later.length, 'line')} {s.later.length === 1 ? 'waits' : 'wait'} for later<small>{list(s.later.map((l) => `${l.text} (${l.where})`))}</small></span></li>{/if}
      <li><span class="ic"><Icon name="sparkle" size={16} weight="bold" /></span><span>{word(s.month)} starts with {plural(s.newTargets, 'target')}<small>{s.focus ? `focus: ${s.focus}` : 'no focus picked'}{s.paused.length ? ` · paused: ${list(s.paused)}` : ''}</small></span></li>
      {#if s.repeats}<li><span class="ic"><Icon name="arrows-clockwise" size={16} weight="bold" /></span><span>{plural(s.repeats, 'repeating task')} {s.repeats === 1 ? 'goes' : 'go'} on {word(s.month)}'s days</span></li>{/if}
      <li><span class="ic"><Icon name="x" size={16} weight="bold" /></span>{#if s.dropped.length}<span>{plural(s.dropped.length, 'line')} dropped<small>{list(s.dropped)}</small></span>{:else}<span>Nothing is dropped</span>{/if}</li>
    </ul>
    <p class="undo">You can come back to any part, and Undo takes it all back.</p>
  </section>
{/if}

<style>
  .card { position: absolute; left: 50px; top: 470px; width: 460px; padding: 20px 24px; border: 1px solid var(--line-default); border-radius: 14px; background: var(--bg-surface); box-shadow: var(--shadow-card); }
  h2 { margin: 0 0 4px; display: flex; align-items: center; gap: 10px; font: 500 21px var(--font-title); color: var(--ink-primary); }
  h2 i { width: 12px; height: 12px; transform: rotate(45deg); background: var(--ritual-purple); border-radius: 2px; }
  .sub { margin: 0 0 14px; font: 500 13px var(--font-text); color: var(--ink-secondary); }
  ul { margin: 0; padding: 0; list-style: none; display: grid; gap: 10px; }
  li { display: grid; grid-template-columns: 22px 1fr; gap: 8px; font: 500 15px/1.4 var(--font-text); color: var(--ink-primary); }
  .ic { padding-top: 2px; color: var(--ritual-deep); }
  small { display: block; font: 500 12px/1.4 var(--font-text); color: var(--ink-secondary); }
  .undo { margin: 14px 0 0; padding-top: 12px; border-top: 1px solid var(--line-soft); font: 500 12px var(--font-text); color: var(--ink-secondary); }
</style>
