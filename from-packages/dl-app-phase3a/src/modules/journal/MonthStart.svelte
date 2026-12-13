<script lang="ts">
  // Month start, three steps. Nothing is written until "Start <month>", then
  // one command does it all (one Undo). "Not now" keeps the reminder.
  //   1 Last month: still open → carry over · Someday · drop
  //   2 Future log: this month's items → this month · a day · not yet
  //   3 Welcome: routines keep or pause, and the month's intention
  import type { CarryChoice, FutureChoice } from '../../core/commands/month';
  import { previousMonth } from '../../core/commands/month';
  import { findDate } from '../../core/format/dates';
  import type { RitualProps } from '../../core/modules';
  import { monthPlace } from '../../core/places';
  import { monthName, shortDate } from '../../core/rules/time';
  import RitualPanel from '../../ui/RitualPanel.svelte';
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

  const name = $derived(monthName(month, ctx.today));
  const lastOpen = $derived([...monthTop3(ctx.page(last)), ...monthAlso(ctx.page(last))].map((e) => e.entry).filter((e) => e.mark === 'task' && e.state === 'open'));
  const coming = $derived(futureMonth(ctx.page('future'), month).map((e) => e.entry).filter((e) => e.mark !== 'task' || e.state === 'open'));
  const running = $derived(routines(ctx.page('routines')).filter((r) => r.id));

  let step = $state(1);
  let carry = $state<Record<string, CarryChoice>>({});
  let future = $state<Record<string, FutureChoice>>({});
  let typedDay = $state<Record<string, string>>({});
  let pause = $state<string[]>([]);
  let intention = $state('');

  function setDay(id: string, text: string) {
    typedDay[id] = text;
    const found = findDate(text, `${month}-01` < ctx.today ? ctx.today : `${month}-01`);
    if (found) future[id] = found.date;
  }

  async function finish() {
    await ctx.run('month.start', {
      month,
      carry: Object.fromEntries(lastOpen.map((e) => [e.id!, carry[e.id!] ?? 'carry'])),
      future: Object.fromEntries(coming.map((e) => [e.id!, future[e.id!] ?? 'month'])),
      pause,
      intention,
    });
    ctx.close();
  }

  const CARRY: Array<[CarryChoice, string]> = [['carry', 'Carry over'], ['someday', 'Someday'], ['drop', 'Drop']];
  const TITLES = $derived([`Last month · ${monthName(previousMonth(month), ctx.today)}`, 'From the Future log', `Welcome to ${name}`]);
</script>

<RitualPanel title="Month start · {TITLES[step - 1]}" meta="Plan {name}" {step} steps={3} onclose={ctx.close}>
  {#if step === 1}
    {#if lastOpen.length}
      <p class="lead body-s">Still open from last month. Carried ones keep their history there.</p>
      {#each lastOpen as entry (entry.id)}
        <div class="choice">
          <span class="text">{entry.text}</span>
          <span class="pills">
            {#each CARRY as [key, label]}
              <button class="pill label-s" class:on={(carry[entry.id!] ?? 'carry') === key} onclick={() => (carry[entry.id!] = key)}>{label}</button>
            {/each}
          </span>
        </div>
      {/each}
    {:else}
      <p class="lead body-s">Nothing left open from last month.</p>
    {/if}
  {:else if step === 2}
    {#if coming.length}
      <p class="lead body-s">Planned for {name} in the Future log. Give one a day, or let it wait.</p>
      {#each coming as entry (entry.id)}
        {@const choice = future[entry.id!] ?? 'month'}
        <div class="choice">
          <span class="text">{entry.text}</span>
          <span class="pills">
            <button class="pill label-s" class:on={choice === 'month'} onclick={() => (future[entry.id!] = 'month')}>This month</button>
            <input class="day label-s" class:on={/^\d{4}-\d{2}-\d{2}$/.test(choice)} placeholder="a day: 4 dec"
              value={typedDay[entry.id!] ?? ''} oninput={(event) => setDay(entry.id!, event.currentTarget.value)} />
            <button class="pill label-s" class:on={choice === 'next'} onclick={() => (future[entry.id!] = 'next')}>Not yet</button>
          </span>
        </div>
        {#if /^\d{4}-\d{2}-\d{2}$/.test(choice)}<p class="landed label-s">→ {shortDate(choice)}</p>{/if}
      {/each}
    {:else}
      <p class="lead body-s">Nothing waiting in the Future log for {name}.</p>
    {/if}
  {:else}
    {#if running.length}
      <p class="sub label-s">Routines carry on. Pause any you won't do this month.</p>
      <div class="routines">
        {#each running as routine (routine.id)}
          <button class="pill label-s" class:paused={pause.includes(routine.id!)}
            onclick={() => (pause = pause.includes(routine.id!) ? pause.filter((id) => id !== routine.id) : [...pause, routine.id!])}>
            {pause.includes(routine.id!) ? 'II ' : ''}{routine.text}
          </button>
        {/each}
      </div>
    {/if}
    <label class="field">
      <span class="label-m">{name}'s intention <span class="opt">(optional)</span></span>
      <input class="body-m hand" bind:value={intention} placeholder="what this month is about…" />
    </label>
  {/if}

  {#snippet footer()}
    {#if step > 1}<button onclick={() => (step -= 1)}>Back</button>{/if}
    {#if step < 3}
      <button class="primary" onclick={() => (step += 1)}>Next ›</button>
    {:else}
      <button class="primary" onclick={finish}>Start {name} ✓</button>
    {/if}
  {/snippet}
</RitualPanel>

<style>
  .lead { margin: 0; }
  .sub { margin: 0; color: var(--ink-secondary); }
  .choice { display: flex; align-items: center; gap: 12px; padding: 6px 0; border-bottom: 1px solid var(--journal-divider); }
  .text { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font: 500 15px var(--font-text); }
  .pills, .routines { display: flex; gap: 4px; flex-wrap: wrap; }
  .pill { padding: 4px 10px; border: 1px solid var(--line-default); border-radius: 14px; background: var(--bg-surface); cursor: pointer; font-weight: 700; color: var(--ink-secondary); }
  .pill:hover { border-color: var(--ritual-purple); }
  .pill.on { color: var(--ink-on-fill); background: var(--ritual-purple); border-color: var(--ritual-purple); }
  .pill.paused { color: var(--ink-placeholder); border-style: dashed; }
  .day { width: 92px; height: 26px; padding: 0 10px; border: 1px solid var(--line-default); border-radius: 14px; background: var(--bg-surface); user-select: text; }
  .day.on { border-color: var(--ritual-purple); box-shadow: 0 0 0 2px var(--ritual-soft); }
  .landed { margin: -4px 0 0; text-align: right; color: var(--ritual-deep); }
  .field { display: grid; gap: 6px; }
  .opt { color: var(--ink-secondary); font-weight: 500; }
  input.hand { height: 38px; padding: 0 12px; border: 1px solid var(--line-default); border-radius: var(--radius-row); background: var(--bg-surface); font: 400 18px var(--font-hand); user-select: text; }
</style>
