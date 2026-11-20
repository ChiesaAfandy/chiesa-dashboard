<script lang="ts">
  import Icon from '../../ui/Icon.svelte';
  // Month start (Figma "Month start · 1–3", "Hello, December"). Nothing is
  // written until "Start <month>", then one command does it all (one Undo).
  // "Later" keeps the reminder.
  //   1 Last month: still open → carry over · someday · drop
  //   2 Future Log: this month's items → this month · pick a day · not yet
  //   3 Welcome: routines keep · change rhythm · pause, and the month's intention
  import type { CarryChoice, FutureChoice } from './commands/month';
  import { previousMonth } from './commands/month';
  import { findDate } from '../../core/format/dates';
  import type { RitualProps } from '../../core/modules';
  import { monthPlace } from '../../core/places';
  import { parseRhythm, rhythmLabel } from './rules/routines';
  import { monthName, shortDate } from '../../core/rules/time';
  import RhythmPicker from './parts/RhythmPicker.svelte';
  import RitualPanel from '../../ui/RitualPanel.svelte';
  import Tag from '../../ui/Tag.svelte';
  import { futureMonth, monthAlso, monthTop3, routines } from './lists';

  let { ctx, date }: RitualProps = $props();

  const month = $derived((date ?? ctx.today).slice(0, 7));
  const last = $derived(monthPlace(previousMonth(month)));
  $effect(() => {
    void ctx.ensurePage(last);
    void ctx.ensurePage('future');
    void ctx.ensurePage('routines');
    void ctx.ensurePage(monthPlace(month));
  });

  const name = $derived(monthName(month, ctx.today).split(' ')[0]);
  const lastName = $derived(monthName(previousMonth(month), ctx.today).split(' ')[0]);
  const lastOpen = $derived([...monthTop3(ctx.page(last)), ...monthAlso(ctx.page(last))].map((e) => e.entry).filter((e) => e.mark === 'task' && e.state === 'open'));
  const coming = $derived(futureMonth(ctx.page('future'), month).map((e) => e.entry).filter((e) => e.mark !== 'task' || e.state === 'open'));
  const running = $derived(routines(ctx.page('routines')).filter((r) => r.id));

  let step = $state(1);
  let carry = $state<Record<string, CarryChoice>>({});
  let future = $state<Record<string, FutureChoice>>({});
  let picking = $state<string | null>(null);
  let pause = $state<string[]>([]);
  let rhythms = $state<Record<string, string>>({});
  let changing = $state<string | null>(null);
  let intention = $state('');

  const isDay = (choice: string) => /^\d{4}-\d{2}-\d{2}$/.test(choice);
  function typeDay(id: string, text: string) {
    const found = findDate(text, `${month}-01` < ctx.today ? ctx.today : `${month}-01`);
    if (found) future[id] = found.date;
  }

  async function finish() {
    await ctx.run('month.start', {
      month,
      carry: Object.fromEntries(lastOpen.map((e) => [e.id!, carry[e.id!] ?? 'carry'])),
      future: Object.fromEntries(coming.map((e) => [e.id!, future[e.id!] ?? 'month'])),
      pause,
      rhythms,
      intention,
    });
    ctx.close();
  }

  const STEPS = ['Last month', 'Future Log', 'Welcome'];
  const CARRY: Array<[CarryChoice, string]> = [['carry', 'carry over'], ['someday', 'someday'], ['drop', 'drop']];
</script>

<RitualPanel icon="sparkle" title="Hello, {name}" meta="Month start · about a minute" {step} steps={STEPS} onclose={() => ctx.close()}>
  {#if step === 1}
    {#if lastOpen.length}
      <h3>{lastName} left {lastOpen.length} month {lastOpen.length === 1 ? 'task' : 'tasks'} open</h3>
      {#each lastOpen as entry (entry.id)}
        <div class="choice">
          <i class="d"></i><span class="text">{entry.text}{#if entry.tag && entry.tag !== 'me'} · {entry.tag.toUpperCase()}{/if}</span>
          <span class="choices">
            {#each CARRY as [key, label]}
              <button class:on={(carry[entry.id!] ?? 'carry') === key} onclick={() => (carry[entry.id!] = key)}>{label}</button>
            {/each}
          </span>
        </div>
      {/each}
      <p class="note">Unfinished never disappears: drop keeps it struck through in {lastName}.</p>
    {:else}
      <h3>Nothing left open from {lastName}.</h3>
    {/if}
  {:else if step === 2}
    {#if coming.length}
      <h3>{coming.length} {coming.length === 1 ? 'thing was' : 'things were'} waiting for {name}</h3>
      {#each coming as entry (entry.id)}
        {@const choice = future[entry.id!] ?? 'month'}
        <div class="choice">
          {#if entry.mark === 'event'}<i class="o"></i>{:else}<i class="d"></i>{/if}
          <span class="text">{entry.text}</span>
          {#if entry.tag}<Tag tag={entry.tag} />{/if}
          <span class="choices">
            <button class:on={choice === 'month'} onclick={() => (future[entry.id!] = 'month')}>this month</button>
            {#if picking === entry.id}
              <input class="day" placeholder="12 dec, fri…" oninput={(e) => typeDay(entry.id!, e.currentTarget.value)}
                onkeydown={(e) => e.key === 'Enter' && (picking = null)} use:focusNow />
            {:else}
              <button class:on={isDay(choice)} onclick={() => (picking = entry.id!)}>{isDay(choice) ? `on ${shortDate(choice)}` : 'pick a day'}</button>
            {/if}
            <button class:on={choice === 'next'} onclick={() => (future[entry.id!] = 'next')}>not yet</button>
          </span>
        </div>
      {/each}
      <p class="note">Things with a day already wait on that day. “Not yet” keeps it in the Future Log for next month.</p>
    {:else}
      <h3>Nothing waiting in the Future Log for {name}.</h3>
    {/if}
  {:else}
    {#if running.length}
      <h3>Your routines keep going</h3>
      {#each running as routine (routine.id)}
        {@const rhythm = rhythms[routine.id!] ?? routine.rhythm ?? 'daily'}
        <div class="choice">
          <span class="loop" aria-hidden="true"><Icon name="arrows-clockwise" size={12} weight="bold" /></span>
          <span class="text">{routine.text} · {rhythmLabel(parseRhythm(rhythm)).toLowerCase()}</span>
          <span class="choices">
            <button class:on={!pause.includes(routine.id!) && changing !== routine.id} onclick={() => { pause = pause.filter((id) => id !== routine.id); changing = null; }}>keep</button>
            <button class:on={changing === routine.id} onclick={() => (changing = changing === routine.id ? null : routine.id!)}>change rhythm</button>
            <button class:on={pause.includes(routine.id!)} onclick={() => { pause = [...pause.filter((id) => id !== routine.id), routine.id!]; changing = null; }}>pause</button>
          </span>
        </div>
        {#if changing === routine.id}<RhythmPicker value={rhythm} onchange={(value) => (rhythms[routine.id!] = value)} />{/if}
      {/each}
    {/if}
    <label class="intent"><span class="note">{name}'s intention</span>
      <input class="hand" bind:value={intention} placeholder={ctx.intentionFor(`${month}-01`)} /></label>
  {/if}

  {#snippet footer()}
    <button class="btn small" onclick={() => ctx.close()}>Later</button>
    <span class="spacer"></span>
    {#if step > 1}<button class="btn small" onclick={() => (step -= 1)}>‹ Back</button>{/if}
    {#if step < 3}
      <button class="btn main" onclick={() => (step += 1)}>Next ›</button>
    {:else}
      <button class="btn main" onclick={finish}><Icon name="check" size={14} weight="bold" />Start {name}</button>
    {/if}
  {/snippet}
</RitualPanel>

<script lang="ts" module>
  export function focusNow(node: HTMLInputElement) {
    node.focus();
  }
</script>

<style>
  .choice { display: flex; align-items: center; gap: 10px; min-height: 30px; }
  .d { width: 8px; height: 8px; flex: none; transform: rotate(45deg); border: 1.5px solid var(--ink-primary); border-radius: 1.5px; margin: 0 2px; }
  .o { width: 10px; height: 10px; flex: none; border: 1.5px solid var(--ink-primary); border-radius: 50%; }
  .loop { width: 14px; color: var(--ink-secondary); }
  .text { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font: 500 15px var(--font-text); }
  .day { width: 110px; height: 24px; padding: 0 8px; border: 1px solid var(--ritual-purple); border-radius: 6px; font: 500 12px var(--font-text); user-select: text; }
  .intent { display: flex; align-items: baseline; gap: 12px; }
  .intent input { flex: 1; height: 30px; border: none; border-bottom: 1px dashed var(--line-default); background: none; outline: none; user-select: text; }
</style>
