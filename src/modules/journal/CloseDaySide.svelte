<script lang="ts">
  // "When you close", beside the Close the day book (1.2.0, report 28 Nov 00.34): exactly what the
  // button will do, in words, so nothing closing does stays hidden (rule R-visible).
  import type { RitualProps } from '../../core/modules';
  import { longDate } from '../../core/rules/time';
  import { showTime } from '../../core/rules/showtime.svelte';
  import Icon from '../../ui/Icon.svelte';
  import { plural } from './closeDayDraft.svelte';
  import { closeSide } from './closeSide.svelte';

  let { ctx }: RitualProps = $props();
  const s = $derived(closeSide.summary);
  const name = (date: string) => longDate(date).replace(/ \d+ \w+$/, '').replace(/,.*$/, '');
  const dayNum = (date: string) => Number(date.slice(8));
  const list = (items: string[]) => (items.length > 3 ? `${items.slice(0, 3).join(', ')} and ${items.length - 3} more` : items.join(', '));
</script>

{#if s}
  <section class="card" aria-label="When you close">
    <h2><i></i>When you close</h2>
    <p class="sub">What the Close the day button will do, all with one Undo</p>
    <ul>
      <li><span class="ic"><Icon name="check" size={16} weight="bold" /></span><span>{name(s.date)} {dayNum(s.date)} is closed<small>{[s.mood ? `mood ${s.mood[0].toUpperCase()}${s.mood.slice(1)}` : 'no mood picked', s.journal ? 'Journal kept' : '', s.thoughts ? `how it felt as ${plural(s.thoughts, '= line')}` : ''].filter(Boolean).join(' · ')}</small></span></li>
      {#if s.doneNow.length}
        <li><span class="ic"><Icon name="check" size={16} weight="bold" /></span><span>{plural(s.doneNow.length, 'line')} marked done<small>{list(s.doneNow)}</small></span></li>
      {/if}
      {#if s.toTomorrow.length}
        <li><span class="ic"><Icon name="arrow-right" size={16} weight="bold" /></span><span>{plural(s.toTomorrow.length, 'line')} {s.toTomorrow.length === 1 ? 'goes' : 'go'} to {name(s.tomorrow)} {dayNum(s.tomorrow)}<small>{list(s.toTomorrow.map((t) => `${t.text} (moved ${t.moved}×)`))}</small></span></li>
      {/if}
      {#if s.toLater.length}
        <li><span class="ic"><Icon name="arrow-right" size={16} weight="bold" /></span><span>{plural(s.toLater.length, 'line')} {s.toLater.length === 1 ? 'goes' : 'go'} to later<small>{list(s.toLater)}</small></span></li>
      {/if}
      <li><span class="ic"><Icon name="calendar-dots" size={16} weight="bold" /></span><span>{name(s.tomorrow)} starts with {plural(s.tomorrowCount, 'line')}<small>{[s.priorities ? plural(s.priorities, 'priority').replace('prioritys', 'priorities') : 'no priorities yet', s.first ? `first thing ${showTime(s.first.time)} ${s.first.text}` : ''].filter(Boolean).join(' · ')}</small></span></li>
      <li><span class="ic"><Icon name="x" size={16} weight="bold" /></span>{#if s.dropped.length}<span>{plural(s.dropped.length, 'line')} dropped<small>{list(s.dropped)}</small></span>{:else}<span>Nothing is dropped</span>{/if}</li>
    </ul>
    <p class="undo">You can come back to any part, and Undo takes it all back.</p>
  </section>
{:else}
  <p class="saves">Everything here saves to {ctx.today}.</p>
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
  .saves { position: absolute; left: 60px; top: 690px; font: 500 20px/1.5 var(--font-text); color: var(--ink-secondary); }
</style>
