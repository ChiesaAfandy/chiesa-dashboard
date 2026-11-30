<script lang="ts">
  // The repeating-task rule as a sentence (1.4.0, mock 30 Nov on Figma page 4):
  //   Every [− n +] day · week · month · year
  //   On    (week)  M T W T F S S  ·  any days [− n× +]
  //         (month) day 25 ⌄ · the last Friday ⌄ · any day [− n× +]
  //         (year)  14 Mar ⌄ · any day
  //   Heads-up none · 1 day · 3 days · 1 week
  //   Starts  Mon 30 Nov ⌄   Ends never ⌄
  //   Next: Fri 25 Dec · Mon 25 Jan · Thu 25 Feb
  import Popover from '../../../kit/Popover.svelte';
  import Icon from '../../../ui/Icon.svelte';
  import { dateOf } from '../../../core/rules/time';
  import DayPick from './DayPick.svelte';
  import { formatRepeat, nextDates, parseRepeat, type Repeat, type RepeatOn, type RepeatUnit } from '../rules/repeat';

  let { value, today, onchange }: { value: string; today: string; onchange: (rule: string) => void } = $props();
  const rep = $derived(parseRepeat(value, today));
  const set = (patch: Partial<Repeat>) => onchange(formatRepeat({ ...rep, ...patch }));

  const UNITS: Array<[RepeatUnit, string, string]> = [['d', 'day', 'days'], ['w', 'week', 'weeks'], ['m', 'month', 'months'], ['y', 'year', 'years']];
  const WEEK = [1, 2, 3, 4, 5, 6, 0];
  const WD = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const ORD: Array<[number, string]> = [[1, 'first'], [2, 'second'], [3, 'third'], [4, 'fourth'], [-1, 'last']];
  const AHEAD: Array<[number, string]> = [[0, 'none'], [1, '1 day'], [3, '3 days'], [7, '1 week']];
  const day = (d: string) => dateOf(d).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
  const ord = (n: number) => `${n}${n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th'}`;

  function unit(u: RepeatUnit) {
    if (u === rep.unit) return;
    const start = dateOf(rep.start);
    const on: RepeatOn = u === 'm' ? { kind: 'date', day: start.getDate() }
      : u === 'w' ? { kind: 'days', days: [start.getDay()] }
      : u === 'y' ? { kind: 'yearday', month: start.getMonth() + 1, day: start.getDate() }
      : { kind: 'any', times: 1 };
    set({ unit: u, on });
  }
  const times = $derived(rep.on.kind === 'any' ? rep.on.times : 1);
  const maxTimes = $derived(rep.unit === 'w' ? 7 * rep.every : rep.unit === 'm' ? 28 * rep.every : 365);
  const toggleDay = (d: number) => {
    const days = rep.on.kind === 'days' ? rep.on.days : [];
    const next = days.includes(d) ? days.filter((x) => x !== d) : [...days, d].sort();
    set({ on: next.length ? { kind: 'days', days: next } : { kind: 'any', times: 1 } });
  };
  let pop = $state<string | null>(null);
  const next = $derived(nextDates(rep, today, 3));
</script>

<div class="builder">
  <div class="line">
    <span class="what">Every</span>
    <span class="step">
      <button aria-label="Fewer" disabled={rep.every <= 1} onclick={() => set({ every: rep.every - 1 })}><Icon name="minus" size={12} weight="bold" /></button>
      <span class="n">{rep.every}</span>
      <button aria-label="More" disabled={rep.every >= 12} onclick={() => set({ every: rep.every + 1 })}><Icon name="plus" size={12} weight="bold" /></button>
    </span>
    <span class="seg" role="radiogroup" aria-label="Every what">
      {#each UNITS as [u, one, many] (u)}<button role="radio" aria-checked={rep.unit === u} class:on={rep.unit === u} onclick={() => unit(u)}>{rep.every === 1 ? one : many}</button>{/each}
    </span>
  </div>

  {#if rep.unit !== 'd'}
    <div class="line">
      <span class="what">On</span>
      {#if rep.unit === 'w'}
        <span class="days" role="group" aria-label="Weekdays">
          {#each WEEK as d (d)}<button class:on={rep.on.kind === 'days' && rep.on.days.includes(d)} aria-pressed={rep.on.kind === 'days' && rep.on.days.includes(d)} title={WD[d]} onclick={() => toggleDay(d)}>{WD[d][0]}</button>{/each}
        </span>
      {:else if rep.unit === 'm'}
        <span class="anchor">
          <button class="pill" class:on={rep.on.kind === 'date'} onclick={() => (pop = 'date')}>{rep.on.kind === 'date' ? (rep.on.day < 0 ? 'the last day' : `day ${rep.on.day}`) : 'a date'}<Icon name="caret-down" size={12} weight="bold" /></button>
          {#if pop === 'date'}
            <Popover title="Which day of the month" width={286} onclose={() => (pop = null)}>
              <div class="grid">
                {#each Array.from({ length: 31 }, (_, i) => i + 1) as n (n)}<button class:on={rep.on.kind === 'date' && rep.on.day === n} onclick={() => { set({ on: { kind: 'date', day: n } }); pop = null; }}>{n}</button>{/each}
                <button class="wide" class:on={rep.on.kind === 'date' && rep.on.day < 0} onclick={() => { set({ on: { kind: 'date', day: -1 } }); pop = null; }}>Last day</button>
              </div>
            </Popover>
          {/if}
        </span>
        <span class="anchor">
          <button class="pill" class:on={rep.on.kind === 'nth'} onclick={() => (pop = 'nth')}>{rep.on.kind === 'nth' ? `the ${ORD.find(([n]) => rep.on.kind === 'nth' && n === rep.on.nth)?.[1]} ${WD[rep.on.weekday].slice(0, 3)}` : 'a weekday'}<Icon name="caret-down" size={12} weight="bold" /></button>
          {#if pop === 'nth'}
            <Popover title="Which weekday" width={340} onclose={() => (pop = null)}>
              {#each ORD as [n, word] (n)}
                <div class="nth"><span>the {word}</span>
                  {#each WEEK as d (d)}<button class:on={rep.on.kind === 'nth' && rep.on.nth === n && rep.on.weekday === d} title="the {word} {WD[d]}" onclick={() => { set({ on: { kind: 'nth', nth: n, weekday: d } }); pop = null; }}>{WD[d].slice(0, 2)}</button>{/each}
                </div>
              {/each}
            </Popover>
          {/if}
        </span>
      {:else}
        <span class="anchor">
          <button class="pill" class:on={rep.on.kind === 'yearday'} onclick={() => (pop = 'year')}>{rep.on.kind === 'yearday' ? dateOf(`2026-${String(rep.on.month).padStart(2, '0')}-${String(rep.on.day).padStart(2, '0')}`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : 'a date'}<Icon name="caret-down" size={12} weight="bold" /></button>
          {#if pop === 'year'}<DayPick title="The date each year" {today} value={rep.on.kind === 'yearday' ? `${today.slice(0, 4)}-${String(rep.on.month).padStart(2, '0')}-${String(rep.on.day).padStart(2, '0')}` : undefined} onpick={(d) => set({ on: { kind: 'yearday', month: Number(d.slice(5, 7)), day: Number(d.slice(8)) } })} onclose={() => (pop = null)} />{/if}
        </span>
      {/if}
      <button class="pill" class:on={rep.on.kind === 'any'} onclick={() => set({ on: { kind: 'any', times } })}>{rep.unit === 'w' ? 'any days' : 'any day'}</button>
      {#if rep.on.kind === 'any'}
        <span class="step">
          <button aria-label="Fewer times" disabled={times <= 1} onclick={() => set({ on: { kind: 'any', times: times - 1 } })}><Icon name="minus" size={12} weight="bold" /></button>
          <span class="n">{times}×</span>
          <button aria-label="More times" disabled={times >= maxTimes} onclick={() => set({ on: { kind: 'any', times: times + 1 } })}><Icon name="plus" size={12} weight="bold" /></button>
        </span>
      {/if}
    </div>
  {/if}

  <div class="line">
    <span class="what">Heads-up</span>
    <span class="seg" role="radiogroup" aria-label="Heads-up before">
      {#each AHEAD as [n, word] (n)}<button role="radio" aria-checked={rep.ahead === n} class:on={rep.ahead === n} onclick={() => set({ ahead: n })}>{word}</button>{/each}
    </span>
  </div>

  <div class="line">
    <span class="what">Starts</span>
    <span class="anchor">
      <button class="pill" onclick={() => (pop = 'start')}>{day(rep.start)}<Icon name="caret-down" size={12} weight="bold" /></button>
      {#if pop === 'start'}<DayPick title="Starts" {today} value={rep.start} onpick={(d) => set({ start: d })} onclose={() => (pop = null)} />{/if}
    </span>
    <span class="anchor">
      <button class="pill" onclick={() => (pop = 'end')}>Ends: {rep.end ? day(rep.end) : 'never'}<Icon name="caret-down" size={12} weight="bold" /></button>
      {#if pop === 'end'}<DayPick title="Ends" {today} value={rep.end} onpick={(d) => set({ end: d > rep.start ? d : undefined })} onclose={() => (pop = null)} />{/if}
    </span>
    {#if rep.end}<button class="pill" onclick={() => set({ end: undefined })}>Never ends</button>{/if}
  </div>

  <p class="next">Next: <b>{next.map((o) => (o.date ? day(o.date) : dateOf(`${o.month}-01`).toLocaleDateString('en-GB', { month: 'long' }) + ', any day')).join(' · ') || 'nothing ahead'}</b></p>
</div>

<style>
  .builder { display: grid; gap: 8px; }
  .line { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
  .what { width: 64px; flex: none; font: 700 12px var(--font-text); color: var(--accent-sky-deep); }
  .anchor { position: relative; }
  .pill { display: inline-flex; align-items: center; gap: 4px; height: 32px; padding: 0 11px; border: 1px solid var(--line-default); border-radius: 16px; background: var(--bg-surface); cursor: pointer; color: var(--ink-secondary); font: 600 12px var(--font-text); white-space: nowrap; }
  .pill:hover { border-color: var(--accent-sky); }
  .pill.on { border-color: var(--accent-sky); background: var(--accent-sky-soft); color: var(--accent-sky-deep); }
  .step { display: inline-flex; align-items: center; height: 34px; border: 1px solid var(--line-default); border-radius: 16px; background: var(--bg-surface); }
  .step button { display: grid; place-items: center; width: 32px; height: 32px; padding: 0; border: 0; border-radius: 16px; background: none; cursor: pointer; color: var(--ink-secondary); }
  .step button:hover:not(:disabled) { color: var(--accent-sky-deep); }
  .step button:disabled { opacity: 0.4; cursor: default; }
  .n { min-width: 22px; text-align: center; font: 700 12px var(--font-text); color: var(--ink-primary); font-variant-numeric: tabular-nums; }
  .seg { display: inline-flex; border: 1px solid var(--line-default); border-radius: 17px; overflow: hidden; background: var(--bg-surface); }
  .seg button { height: 32px; padding: 0 11px; border: 0; border-right: 1px solid var(--line-default); background: none; cursor: pointer; color: var(--ink-secondary); font: 600 12px var(--font-text); white-space: nowrap; }
  .seg button:last-child { border-right: 0; }
  .seg button.on { background: var(--accent-sky-soft); color: var(--accent-sky-deep); }
  .days { display: inline-flex; gap: 3px; }
  .days button { display: grid; place-items: center; width: 32px; height: 32px; padding: 0; border: 1px solid var(--line-default); border-radius: 50%; background: var(--bg-surface); cursor: pointer; color: var(--ink-secondary); font: 600 12px var(--font-text); }
  .days button.on { border-color: var(--accent-sky); background: var(--accent-sky-soft); color: var(--accent-sky-deep); }
  .grid { display: grid; grid-template-columns: repeat(7, 32px); gap: 4px; }
  .grid button, .nth button { height: 32px; padding: 0; border: 1px solid var(--line-default); border-radius: var(--radius-chip); background: var(--bg-surface); cursor: pointer; color: var(--ink-primary); font: 600 12px var(--font-text); }
  .grid button.on, .nth button.on { border-color: var(--accent-sky); background: var(--accent-sky-soft); color: var(--accent-sky-deep); }
  .grid .wide { grid-column: span 3; }
  .nth { display: grid; grid-template-columns: 64px repeat(7, 32px); gap: 3px; align-items: center; margin-bottom: 4px; }
  .nth span { font: 600 12px var(--font-text); color: var(--ink-secondary); }
  .nth button { width: 32px; }
  .next { margin: 2px 0 0 70px; font: 600 12px var(--font-text); color: var(--ink-secondary); }
  .next b { color: var(--ink-primary); }
</style>
