<script lang="ts">
  // "When you close the week", beside the Close the week book: exactly what the button will do.
  import type { RitualProps } from '../../core/modules';
  import Icon from '../../ui/Icon.svelte';
  import { plural } from './closeDayDraft.svelte';
  import { weekName } from './rules/week';
  import { weekSide } from './weekSide.svelte';

  let { ctx: _ }: RitualProps = $props();
  const s = $derived(weekSide.summary);
  const list = (items: string[]) => (items.length > 3 ? `${items.slice(0, 3).join(', ')} and ${items.length - 3} more` : items.join(', '));
</script>

{#if s}
  <section class="card" aria-label="When you close the week">
    <h2><i></i>When you close {weekName(s.week)}</h2>
    <p class="sub">What the Close the week button will do, all with one Undo</p>
    <ul>
      <li><span class="ic"><Icon name="note-pencil" size={14} weight="bold" /></span><span>The review is kept in {weekName(s.week)}
        <small>{plural(s.toward, 'line')} toward · {plural(s.away, 'line')} away</small></span></li>
      {#if s.targets.track + s.targets.behind + s.targets.reached}
        <li><span class="ic"><Icon name="flag" size={14} weight="bold" /></span><span>Targets
          <small>{[s.targets.reached ? `${s.targets.reached} reached` : '', s.targets.track ? `${s.targets.track} on track` : '', s.targets.behind ? `${s.targets.behind} behind` : ''].filter(Boolean).join(' · ')}</small></span></li>
      {/if}
      {#if s.open.length}<li><span class="ic"><Icon name="arrow-right" size={14} weight="bold" /></span><span>{plural(s.open.length, 'open line')} {s.open.length === 1 ? 'moves' : 'move'} on<small>{list(s.open.map((o) => `${o.text} (${o.where})`))}</small></span></li>{/if}
      {#if s.habits.length}<li><span class="ic"><Icon name="arrows-clockwise" size={14} weight="bold" /></span><span>Missed habits<small>{list(s.habits.map((h) => `${h.text} (${h.where})`))}</small></span></li>{/if}
      <li><span class="ic"><Icon name="calendar-check" size={14} weight="bold" /></span>{#if s.actions.length}<span>{plural(s.actions.length, 'step')} for the week ahead<small>{list(s.actions.map((a) => `${a.text} (${a.where})`))}</small></span>{:else}<span>No steps planned for the week ahead</span>{/if}</li>
      <li><span class="ic"><Icon name="x" size={14} weight="bold" /></span>{#if s.dropped.length}<span>{plural(s.dropped.length, 'line')} dropped<small>{list(s.dropped)}</small></span>{:else}<span>Nothing is dropped</span>{/if}</li>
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
