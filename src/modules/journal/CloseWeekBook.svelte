<script lang="ts">
  // Close the week as a Book spread (1.3.0, R9 §13, mock 30 Nov), the same shape as Start the month.
  // The method's weekly reflection: read the week's daily logs, write what moved you toward the
  // month's focus and what pulled you away (3 each at most), and plan only what you can do in the
  // week ahead.
  //   Left   1 The week in one look: the numbers, the 7 days (mood, done; tap one to read it back
  //            and pick its lines), what moved most
  //          2 Toward · Away: typed, or picked from a day
  //          3 Left open: each open task → a day ahead · This week · Someday · Drop
  //   Right  4 Targets: On track · Behind · Reached
  //          5 Missed habits: another day · Skip
  //          6 The week ahead: what to do, each on a day (or "This week, no day": the month's list)
  // Nothing is written until the purple diamond; one command, one Undo. Later goes back.
  import { onDestroy } from 'svelte';
  import type { RitualProps } from '../../core/modules';
  import type { Entry } from '../../core/model';
  import { getMeta } from '../../core/format/doc';
  import { monthPlace } from '../../core/places';
  import { addDays, dateOf, monthName, shortDate } from '../../core/rules/time';
  import Popover from '../../kit/Popover.svelte';
  import Diamond from '../../ui/Diamond.svelte';
  import Icon from '../../ui/Icon.svelte';
  import MarkIcon from '../../ui/Mark.svelte';
  import BookHead from './parts/BookHead.svelte';
  import { weekLook } from './parts/weekLook';
  import { closableWeek, daysAhead, mondayOf, mondayOfWeek, weekId, weekDays, weekName, weekRange } from './rules/week';
  import { parseRhythm } from './rules/routines';
  import { type OpenChoice, type TargetPace } from './commands/week';
  import { monthTargets, repeating, routines, tickState } from './lists';
  import { sectionEntries } from '../../core/format/doc';
  import { LOG, TOP3 } from '../../core/format/day';
  import { occurrences, taskId } from './rules/repeat';
  import { showTime } from '../../core/rules/showtime.svelte';
  import { actionDay } from '../../core/activity';
  import { weekSide } from './weekSide.svelte';

  let { ctx, date }: RitualProps = $props();
  /** The week: given as "2026-W48", else the one that can be closed now, else last week. */
  const week = $derived(date && /W\d\d$/.test(date) ? date : (closableWeek(ctx.today, ctx.now.getHours()) ?? weekId(addDays(mondayOf(ctx.today), -7))));
  const days = $derived(weekDays(mondayOfWeek(week)));
  const month = $derived(addDays(days[0], 3).slice(0, 7));
  const ahead = $derived(daysAhead(ctx.today, week));
  $effect(() => {
    for (const d of days) void ctx.ensureDay(d);
    for (const d of ahead) void ctx.ensureDay(d);
    void ctx.ensurePage(monthPlace(month));
    void ctx.ensurePage('routines');
  });
  onDestroy(() => (weekSide.summary = null));

  const look = $derived((void ctx.version, weekLook(week, ctx.today, (d) => ctx.day(d))));
  const monthDoc = $derived(ctx.page(monthPlace(month)));
  const focus = $derived((monthDoc && getMeta(monthDoc, 'focus')) || '');
  const targets = $derived(monthTargets(monthDoc).map((e) => e.entry).filter((e) => e.state === 'open'));
  const word = (m: string) => monthName(m, ctx.today).split(' ')[0];
  const dayWord = (d: string) => (d === ctx.today ? 'Today' : `${dateOf(d).toLocaleDateString('en-GB', { weekday: 'short' })} ${Number(d.slice(8))}`);

  /** Habits on set days that the week missed (nothing written for a planned day). */
  const missed = $derived.by(() => {
    void ctx.version;
    return routines(ctx.page('routines')).flatMap((h) => {
      const rhythm = parseRhythm(h.rhythm);
      if (!h.id || rhythm.kind !== 'days') return [];
      return days.filter((d) => d < ctx.today && rhythm.days.includes(dateOf(d).getDay()) && !tickState(ctx.day(d), h.id!)).map((d) => ({ habit: h, day: d }));
    });
  });

  /**
   * What's already on the week ahead, per day (1.4.0, synergy gap 4: plan only what you can do): events and
   * open tasks in the day files, and repeating tasks not written yet (their month not started).
   */
  const planned = $derived.by(() => {
    void ctx.version;
    const reps = repeating(ctx.page('routines'));
    return ahead.map((d) => {
      const doc = ctx.day(d);
      const lines = doc ? [...sectionEntries(doc, TOP3), ...sectionEntries(doc, LOG)].map((e) => e.entry).filter((e) => e.indent === 0 && e.text && (e.mark === 'event' || (e.mark === 'task' && e.state === 'open'))) : [];
      const items = lines.map((e) => ({ text: e.text, time: e.time, repeat: !!e.id && reps.some((r) => e.id!.startsWith(`${r.id}-`)) }));
      for (const r of reps) for (const o of occurrences(r.rep, d, d)) if (!lines.some((e) => e.id === taskId(r.id, o.key))) items.push({ text: r.text, time: undefined, repeat: true });
      return { date: d, items: items.sort((a, b) => (a.time ?? '99').localeCompare(b.time ?? '99')) };
    }).filter((p) => p.items.length);
  });
  let toward = $state<string[]>([]);
  let away = $state<string[]>([]);
  let writing = $state({ toward: '', away: '' });
  let paces = $state<Record<string, TargetPace>>({});
  let open = $state<Record<string, OpenChoice>>({});
  let habits = $state<Record<string, string>>({});
  let actions = $state<Array<{ text: string; day: string }>>([]);
  let step = $state('');
  let stepDay = $state<string>('week');
  let pop = $state<string | null>(null);

  const pace = (e: Entry) => paces[e.id!] ?? 'track';
  const keyOf = (date: string, id: string) => `${date}|${id}`;
  const o = (date: string, e: Entry) => open[keyOf(date, e.id!)] ?? 'week';
  const isDay = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s);
  const whereWord = (to: string) => (isDay(to) ? dayWord(to) : to === 'week' ? 'this week' : to === 'someday' ? 'Someday' : 'dropped');

  function add(list: 'toward' | 'away', text: string) {
    const t = text.trim();
    if (!t) return;
    if (list === 'toward' && toward.length < 3 && !toward.includes(t)) toward = [...toward, t];
    if (list === 'away' && away.length < 3 && !away.includes(t)) away = [...away, t];
    writing[list] = '';
  }
  function addStep() {
    if (step.trim()) actions = [...actions, { text: step.trim(), day: stepDay }];
    step = '';
  }

  const summary = $derived({
    week,
    toward: toward.length,
    away: away.length,
    targets: { track: targets.filter((e) => pace(e) === 'track').length, behind: targets.filter((e) => pace(e) === 'behind').length, reached: targets.filter((e) => pace(e) === 'reached').length },
    open: look.open.filter(({ date, entry }) => o(date, entry) !== 'drop').map(({ date, entry }) => ({ text: entry.text, where: whereWord(o(date, entry)) })),
    dropped: look.open.filter(({ date, entry }) => o(date, entry) === 'drop').map(({ entry }) => entry.text),
    habits: missed.filter(({ habit, day }) => habits[keyOf(day, habit.id!)]).map(({ habit, day }) => ({ text: habit.text, where: habits[keyOf(day, habit.id!)] === 'skip' ? 'skipped' : dayWord(habits[keyOf(day, habit.id!)]) })),
    actions: actions.map((a) => ({ text: a.text, where: whereWord(a.day) })),
  });
  $effect(() => void (weekSide.summary = summary));

  // The week in numbers (R12 D22): Focus time from the action log and the meetings on outside
  // calendars join the journal's own numbers, only when there are some (no zeros).
  let focusMin = $state(0);
  let meetings = $state(0);
  $effect(() => {
    const dates = look.days.map((d) => d.date);
    if (!dates.length) return;
    const from = dates[0];
    const to = dates[dates.length - 1];
    const months = [...new Set([from.slice(0, 7), to.slice(0, 7)])];
    void Promise.all(months.map((m) => ctx.actions(m).catch(() => []))).then((all) => {
      focusMin = all.flat().filter((a) => a.kind === 'focus' && actionDay(a, ctx.clock.dayStartsAt) >= from && actionDay(a, ctx.clock.dayStartsAt) <= to)
        .reduce((n, a) => n + (Number(/^(\d+)/.exec(a.detail ?? '')?.[1]) || 0), 0);
    });
    void ctx.between(from, to, { outside: true }).then((items) => (meetings = items.filter((i) => i.outside && i.time && !i.outside.free).length)).catch(() => {});
  });
  const numbers = $derived([
    { n: look.done, word: 'done' },
    { n: look.closedDays, word: 'of 7 days closed' },
    { n: look.open.length, word: 'left open' },
    ...(focusMin ? [focusMin >= 60 ? { n: Math.round(focusMin / 30) / 2, word: 'h focus' } : { n: focusMin, word: 'min focus' }] : []),
    ...(meetings ? [{ n: meetings, word: meetings === 1 ? 'meeting' : 'meetings' }] : []),
  ]);

  async function finish() {
    await ctx.run('week.close', {
      week, toward, away, month,
      targets: Object.fromEntries(targets.map((e) => [e.id!, pace(e)])),
      open: look.open.map(({ date, entry }) => ({ date, id: entry.id!, to: o(date, entry) })),
      habits: missed.filter(({ habit, day }) => habits[keyOf(day, habit.id!)]).map(({ habit, day }) => ({ id: habit.id!, text: habit.text, missed: day, to: habits[keyOf(day, habit.id!)] })),
      actions,
    });
    ctx.close();
  }
</script>

{#snippet dayChoices(selected: string | undefined, pick: (d: string) => void, title: string, id: string)}
  {#if pop === id}
    <Popover {title} width={250} onclose={() => (pop = null)}>
      {#each ahead as d (d)}<button class="option" class:current={selected === d} onclick={() => { pick(d); pop = null; }}>{dayWord(d)} · {shortDate(d)}</button>{/each}
    </Popover>
  {/if}
{/snippet}

<div class="book-page">
  <div class="left">
    <BookHead tag="Close {weekName(week)}" tone="ritual" title={weekRange(week)} meta="about 5 minutes · nothing here is final" />

    <h3 class="first"><b>1</b> The week <span>in one look</span></h3>
    <div class="numbers">
      {#each numbers as item (item.word)}<span><b>{item.n}</b>{item.word}</span>{/each}
    </div>
    <div class="week" role="list" aria-label="The days of {weekName(week)}">
      {#each look.days as d (d.date)}
        <span class="anchor" role="listitem">
          <button class="day" class:ahead={d.ahead} aria-label="Read {dayWord(d.date)}" aria-expanded={pop === `d${d.date}`}
            onclick={() => (pop = pop === `d${d.date}` ? null : `d${d.date}`)}>
            <span class="dn">{d.name}</span>
            <span class="dm" class:filled={!!d.mood} style:--c={d.mood ? `var(--mood-${d.mood})` : 'var(--line-default)'}></span>
            <span class="dd">{d.ahead ? '' : d.mood ?? (d.closed ? 'closed' : 'not closed')}</span>
            <span class="dc">{d.ahead ? '' : `${d.done} done`}</span>
          </button>
          {#if pop === `d${d.date}`}
            <Popover title={shortDate(d.date)} width={400} onclose={() => (pop = null)}>
              {#each d.lines as line, i (line.id ?? i)}
                <div class="read">
                  <span class="mk"><MarkIcon mark={line.mark === 'task' ? (line.state === 'done' ? 'done' : line.state === 'moved' ? 'moved' : 'task') : line.mark} size={12} /></span>
                  <span class="rt">{line.text}</span>
                  <button class="pbtn" disabled={toward.length >= 3 || toward.includes(line.text)} onclick={() => add('toward', line.text)}>Toward</button>
                  <button class="pbtn" disabled={away.length >= 3 || away.includes(line.text)} onclick={() => add('away', line.text)}>Away</button>
                </div>
              {:else}
                <p class="none">Nothing written on this day.</p>
              {/each}
            </Popover>
          {/if}
        </span>
      {/each}
    </div>
    {#if look.movedMost.length}
      <p class="most"><b>Moved most</b> {look.movedMost.map((e) => `${e.text} ${e.moved}×`).join(' · ')}</p>
    {/if}

    <div class="scroll">
      <h3><b>2</b> Toward and away <span>{focus ? 'from your focus' : 'from the month'}</span></h3>
      {#if focus}<p class="focus">{focus}</p>{/if}
      {#each [['toward', 'Toward', toward], ['away', 'Away', away]] as [key, label, list] (key)}
        {@const k = key as 'toward' | 'away'}
        <div class="row top">
          <span class="what">{label}</span>
          <div class="tlist">
            {#each list as string[] as text, i (text)}
              <p class="tline"><span class="arrow" class:away={k === 'away'}><Icon name={k === 'toward' ? 'arrow-up' : 'arrow-down'} size={12} weight="bold" /></span>{text}
                <button class="x" aria-label="Take it out" onclick={() => (k === 'toward' ? (toward = toward.filter((_, j) => j !== i)) : (away = away.filter((_, j) => j !== i)))}><Icon name="x" size={12} weight="bold" /></button></p>
            {/each}
            {#if (list as string[]).length < 3}
              <div class="write">
                <input bind:value={writing[k]} placeholder={k === 'toward' ? 'what moved you toward it…' : 'what pulled you away…'} onkeydown={(e) => e.key === 'Enter' && add(k, writing[k])} />
                <button class="pbtn" disabled={!writing[k].trim()} onclick={() => add(k, writing[k])}><Icon name="plus" size={12} weight="bold" />Add</button>
              </div>
            {/if}
          </div>
        </div>
      {/each}

      <h3><b>3</b> Left open <span>on the week's days</span></h3>
      {#each look.open as { date: d, entry } (keyOf(d, entry.id!))}
        <div class="open">
          <p class="line"><span class="mk task"></span><span class="tw"><span class="t">{entry.text}</span>
            {#if (entry.moved ?? 0) >= 2}<span class="moved often">moved {entry.moved}× · still worth it?</span>
            {:else}<span class="moved quiet">{shortDate(d)}</span>{/if}</span></p>
          <div class="seg pop" role="radiogroup" aria-label="Where {entry.text} goes">
            <button role="radio" aria-checked={isDay(o(d, entry))} class:on={isDay(o(d, entry))} onclick={() => (pop = pop === `o${d}${entry.id}` ? null : `o${d}${entry.id}`)}>{isDay(o(d, entry)) ? dayWord(o(d, entry)) : 'A day…'}</button>
            <button role="radio" aria-checked={o(d, entry) === 'week'} class:on={o(d, entry) === 'week'} onclick={() => (open[keyOf(d, entry.id!)] = 'week')}>This week</button>
            <button role="radio" aria-checked={o(d, entry) === 'someday'} class:on={o(d, entry) === 'someday'} onclick={() => (open[keyOf(d, entry.id!)] = 'someday')}>Someday</button>
            <button role="radio" aria-checked={o(d, entry) === 'drop'} class:on={o(d, entry) === 'drop'} onclick={() => (open[keyOf(d, entry.id!)] = 'drop')}>Drop</button>
            {@render dayChoices(o(d, entry), (day) => (open[keyOf(d, entry.id!)] = day), 'Which day', `o${d}${entry.id}`)}
          </div>
        </div>
      {:else}
        <p class="none">Nothing left open on the week's days.</p>
      {/each}
    </div>
  </div>

  <div class="right">
    <div class="rbody">
      <h3 class="first"><b>4</b> Targets <span>{word(month)}'s milestones</span></h3>
      {#each targets as entry (entry.id)}
        <div class="open">
          <p class="line"><span class="tg"></span><span class="tw"><span class="t">{entry.text}</span></span></p>
          <div class="seg" role="radiogroup" aria-label="How {entry.text} goes">
            {#each [['track', 'On track'], ['behind', 'Behind'], ['reached', 'Reached']] as [key, label] (key)}
              <button role="radio" aria-checked={pace(entry) === key} class:on={pace(entry) === key} onclick={() => (paces[entry.id!] = key as TargetPace)}>{label}</button>
            {/each}
          </div>
        </div>
      {:else}
        <p class="none">No open targets for {word(month)}.</p>
      {/each}

      {#if missed.length}
        <h3><b>5</b> Missed habits <span>another day, or skip</span></h3>
        {#each missed as { habit, day } (keyOf(day, habit.id!))}
          {@const k = keyOf(day, habit.id!)}
          <div class="open">
            <p class="line"><span class="mk task"></span><span class="tw"><span class="t">{habit.text}</span><span class="moved quiet">missed {shortDate(day)}</span></span></p>
            <div class="seg pop" role="radiogroup" aria-label="{habit.text}, missed {shortDate(day)}">
              <button role="radio" aria-checked={!!habits[k] && habits[k] !== 'skip'} class:on={!!habits[k] && habits[k] !== 'skip'} onclick={() => (pop = pop === `h${k}` ? null : `h${k}`)}>{habits[k] && habits[k] !== 'skip' ? dayWord(habits[k]) : 'Another day…'}</button>
              <button role="radio" aria-checked={habits[k] === 'skip'} class:on={habits[k] === 'skip'} onclick={() => (habits[k] = 'skip')}>Skip</button>
              {@render dayChoices(habits[k], (d) => (habits[k] = d), 'Which day', `h${k}`)}
            </div>
          </div>
        {/each}
      {/if}

      <h3><b>{missed.length ? 6 : 5}</b> The week ahead <span>only what you can do, each on a day</span></h3>
      {#if planned.length}
        <div class="planned" aria-label="Already planned">
          {#each planned as p (p.date)}
            <p><b>{dayWord(p.date)}</b><span>{#each p.items.slice(0, 4) as it, i (i)}{#if i}<em>{' · '}</em>{/if}{#if it.time}<i class="tm">{showTime(it.time)}</i>{' '}{/if}{it.text}{#if it.repeat}{' '}<Icon name="arrows-clockwise" size={12} weight="bold" />{/if}{/each}{#if p.items.length > 4}<em>{` · +${p.items.length - 4} more`}</em>{/if}</span></p>
          {/each}
        </div>
      {/if}
      <div class="tlist">
        {#each actions as a, i (i)}
          <p class="tline"><span class="mk task"></span>{a.text}<span class="from">{whereWord(a.day)}</span>
            <button class="x" aria-label="Take it out" onclick={() => (actions = actions.filter((_, j) => j !== i))}><Icon name="x" size={12} weight="bold" /></button></p>
        {/each}
        <div class="write">
          <input bind:value={step} placeholder="a step for the week ahead…" onkeydown={(e) => e.key === 'Enter' && addStep()} />
          <button class="pbtn" disabled={!step.trim()} onclick={addStep}><Icon name="plus" size={12} weight="bold" />Add</button>
        </div>
        <div class="days" role="radiogroup" aria-label="Which day">
          {#each ahead as d (d)}<button role="radio" aria-checked={stepDay === d} class:on={stepDay === d} onclick={() => (stepDay = d)}>{dayWord(d)}</button>{/each}
          <button role="radio" aria-checked={stepDay === 'week'} class:on={stepDay === 'week'} onclick={() => (stepDay = 'week')}>This week, no day</button>
        </div>
      </div>
    </div>

    <div class="keys">
      <span class="later"><Diamond size={70} keycap tone="glass" label="Later" below title="Later: back to the month, nothing is lost" onclick={() => ctx.close()}><Icon name="clock" size={20} weight="bold" /></Diamond></span>
      <span class="close"><Diamond size={124} keycap tone="purple" below label="Close {weekName(week)}" onclick={finish}><Icon name="calendar-check" size={28} weight="bold" /></Diamond></span>
    </div>
  </div>
</div>

<style>
  .book-page { display: contents; --tone: var(--ritual-purple); --deep: var(--ritual-deep); }
  h3 { display: flex; align-items: baseline; gap: 8px; margin: 16px 0 6px; font: 700 14px var(--font-text); color: var(--deep); }
  h3.first { margin-top: 0; }
  h3 b { font-weight: 700; }
  h3 span { font: 500 12px var(--font-text); color: var(--ink-secondary); }
  .numbers { display: flex; gap: 22px; margin-bottom: 8px; }
  .numbers span { display: grid; font: 600 12px var(--font-text); color: var(--ink-secondary); }
  .numbers b { font: 400 26px/1.1 var(--font-title); color: var(--ink-primary); }
  .week { display: grid; grid-template-columns: repeat(7, 1fr); gap: 6px; }
  .anchor { position: relative; }
  .day { width: 100%; display: grid; justify-items: center; gap: 5px; padding: 8px 2px 6px; border: 1px solid var(--line-default); border-radius: var(--radius-row); background: var(--bg-surface); cursor: pointer; }
  .day:hover, .day[aria-expanded='true'] { border-color: var(--tone); background: var(--ritual-soft); }
  .day.ahead { opacity: 0.6; }
  .dn { font: 700 12px var(--font-text); color: var(--ink-primary); }
  .dm { width: 16px; height: 16px; margin: 3px 0; transform: rotate(45deg); border: 2px solid var(--c); border-radius: 3px; }
  .dm.filled { background: var(--c); }
  .dd, .dc { font: 500 12px var(--font-text); color: var(--ink-secondary); white-space: nowrap; }
  .dd { text-transform: capitalize; }
  .dc { color: var(--ink-primary); }
  .most { margin: 8px 0 0; font: 500 13px var(--font-text); color: var(--ink-secondary); }
  .most b { margin-right: 6px; font-weight: 700; color: var(--signal-red); }
  .read { display: flex; align-items: center; gap: 8px; min-height: 32px; }
  .rt { flex: 1; min-width: 0; font: 500 14px var(--font-text); color: var(--ink-primary); }
  .scroll { min-height: 0; flex: 0 1 auto; overflow-y: auto; }
  .focus { margin: 0 0 6px 74px; font: 400 19px/1.25 var(--font-hand); color: var(--ink-primary); }
  .line { display: flex; align-items: center; gap: 12px; min-height: 28px; margin: 0; font: 500 16px var(--font-text); }
  .mk { flex: none; width: 16px; display: grid; place-items: center; color: var(--ink-secondary); }
  .mk.task::before { content: ''; width: 9px; height: 9px; transform: rotate(45deg); border: 1.5px solid var(--ink-primary); border-radius: 1.5px; }
  .tg { flex: none; width: 12px; height: 12px; margin: 0 2px; border: 1.5px solid var(--tone); border-radius: 50%; box-shadow: inset 0 0 0 2.5px var(--journal-paper), inset 0 0 0 6px var(--tone); }
  .none { margin: 4px 0; font: 500 14px var(--font-text); color: var(--ink-secondary); }
  .open { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: 10px; min-height: 36px; }
  .open .line { min-width: 0; }
  .open .line .tw { min-width: 0; display: grid; }
  .open .line .t { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .moved { line-height: 1.2; font: 600 12px var(--font-text); color: var(--deep); }
  .moved.quiet { color: var(--ink-secondary); }
  .moved.often { color: var(--signal-red); }
  .seg { position: relative; display: flex; border: 1px solid var(--line-default); border-radius: 8px; }
  .seg button { height: 32px; padding: 0 9px; border: none; border-right: 1px solid var(--line-default); background: none; cursor: pointer; font: 600 12px var(--font-text); color: var(--ink-secondary); white-space: nowrap; }
  .seg button:first-child { border-radius: 7px 0 0 7px; }
  .seg button:last-of-type { border-right: none; border-radius: 0 7px 7px 0; }
  .seg button:hover { background: var(--ritual-soft); }
  .seg button.on { background: var(--ritual-soft); color: var(--deep); }
  .rbody { flex: 1; min-height: 0; margin: 0 -10px 170px 0; padding-right: 10px; overflow-y: auto; }
  .row { display: flex; align-items: center; gap: 12px; min-height: 34px; margin: 2px 0; }
  .row.top { align-items: flex-start; }
  .what { width: 62px; flex: none; text-align: right; font: 700 12px var(--font-text); color: var(--deep); }
  .row.top .what { padding-top: 9px; }
  .tlist { flex: 1; min-width: 0; display: grid; gap: 2px; }
  .tline { display: flex; align-items: center; gap: 12px; min-height: 30px; margin: 0; font: 500 15px var(--font-text); }
  .arrow { flex: none; width: 16px; display: grid; place-items: center; color: var(--done-text); }
  .arrow.away { color: var(--signal-red); }
  .from { margin-left: auto; font: 600 12px var(--font-text); color: var(--ink-secondary); }
  .from + .x { margin-left: 0; }
  .x { margin-left: auto; width: 32px; height: 32px; flex: none; display: grid; place-items: center; border: 1px solid var(--line-default); border-radius: var(--radius-chip); background: none; cursor: pointer; color: var(--ink-secondary); }
  .write { display: flex; gap: 8px; align-items: center; padding: 4px 0; }
  .write input { flex: 1; min-width: 0; height: 32px; padding: 0 8px; border: 1px dashed var(--tone); border-radius: var(--radius-chip); background: var(--bg-surface); color: var(--ink-primary); font: 500 15px var(--font-text); }
  .days { display: flex; flex-wrap: wrap; gap: 4px; }
  .days button { height: 32px; padding: 0 9px; border: 1px solid var(--line-default); border-radius: var(--radius-chip); background: none; cursor: pointer; font: 600 12px var(--font-text); color: var(--ink-secondary); }
  .days button:hover { border-color: var(--tone); }
  .days button.on { border-color: var(--tone); background: var(--ritual-soft); color: var(--deep); }
  .pbtn { display: inline-flex; align-items: center; gap: 4px; height: 32px; padding: 0 8px; border: 1px solid var(--line-default); border-radius: 7px; background: none; cursor: pointer; font: 700 12px var(--font-text); color: var(--ink-secondary); white-space: nowrap; }
  .pbtn:hover:not(:disabled) { border-color: var(--tone); color: var(--deep); }
  .pbtn:disabled { color: var(--ink-placeholder); cursor: default; }
  .option { display: block; width: 100%; min-height: 32px; padding: 6px 8px; border: none; border-radius: var(--radius-button); background: none; cursor: pointer; font: 600 13px var(--font-text); color: var(--ink-primary); text-align: left; }
  .option:hover, .option.current { background: var(--ritual-soft); }
  .keys { position: absolute; right: 30px; bottom: 44px; display: flex; align-items: flex-end; gap: 12px; }
  .later { margin-bottom: 6px; }
  .planned { display: grid; gap: 2px; margin: 0 0 8px; padding: 6px 10px; border-radius: var(--radius-row); background: var(--ritual-soft); }
  .planned p { display: flex; gap: 10px; margin: 0; font: 500 13px/1.45 var(--font-text); color: var(--ink-primary); }
  .planned b { width: 56px; flex: none; font: 700 12px/1.6 var(--font-text); color: var(--deep); }
  .planned em { font-style: normal; color: var(--ink-secondary); white-space: pre; }
  .planned .tm { font-style: normal; font-weight: 700; color: var(--deep); }
  .planned :global(svg) { vertical-align: -1px; color: var(--deep); }
</style>
