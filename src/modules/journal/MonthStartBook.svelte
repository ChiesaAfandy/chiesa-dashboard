<script lang="ts">
  // Start the month as a Book spread (1.2.6, R9 §9, mock "Start December" 29 Nov), the same shape as
  // Close the day. It is the method's monthly migration, done at the end of the month before:
  //   Left   1 Last month in one look: the numbers, each open target (reached · carry · drop)
  //          2 Still open: each month task (December · a later month · Someday · drop)
  //   Right  3 The month from the Future log: on the month · its target · a day · not yet
  //          3b Repeating tasks this month, each time on its day (Change day… · Skip) (1.4.0)
  //          4 The month: the focus (one of your intentions), its targets, each habit: Keep · Change… · Rest
  // Step 1 also shows last month's week reviews (toward / away), the monthly reflection's raw material.
  // Nothing is written until the purple diamond; one command, one Undo. Later goes back.
  import { onDestroy } from 'svelte';
  import type { RitualProps } from '../../core/modules';
  import type { Entry } from '../../core/model';
  import { getMeta } from '../../core/format/doc';
  import { picksOf } from '../../core/format/onMonth';
  import { monthPlace } from '../../core/places';
  import { monthName, nextMonth, shortDate } from '../../core/rules/time';
  import DateDiamonds from '../../kit/DateDiamonds.svelte';
  import Popover from '../../kit/Popover.svelte';
  import Diamond from '../../ui/Diamond.svelte';
  import Icon from '../../ui/Icon.svelte';
  import MarkIcon from '../../ui/Mark.svelte';
  import BookHead from './parts/BookHead.svelte';
  import RhythmPicker from './parts/RhythmPicker.svelte';
  import { parseRhythm, rhythmLabel } from './rules/routines';
  import { previousMonth, type CarryChoice, type FutureChoice, type TargetChoice } from './commands/month';
  import { futureMonth, monthAlso, monthTargets, monthTop3, repeating, routines, somedaySince, staleIdeas } from './lists';
  import { occurrences } from './rules/repeat';
  import { mondayOf, weekId, weekName } from './rules/week';
  import { weekReview } from './parts/weekLook';
  import { weekPlace } from '../../core/places';
  import { addDays } from '../../core/rules/time';
  import { monthSide } from './monthSide.svelte';

  let { ctx, date }: RitualProps = $props();
  const month = $derived((date ?? ctx.today).slice(0, 7));
  const last = $derived(previousMonth(month));
  $effect(() => {
    void ctx.ensurePage(monthPlace(last));
    void ctx.ensurePage(monthPlace(month));
    void ctx.ensurePage('future');
    void ctx.ensurePage('routines');
    void ctx.ensurePage('someday');
    for (const w of lastWeeks) void ctx.ensurePage(weekPlace(w));
  });
  /** Last month's weeks (a week belongs to the month of its Thursday, ISO). */
  const lastWeeks = $derived.by(() => {
    const ids: string[] = [];
    for (let d = `${last}-01`; d.startsWith(last); d = addDays(d, 1)) { const w = weekId(d); if (!ids.includes(w) && addDays(mondayOf(d), 3).startsWith(last)) ids.push(w); }
    return ids;
  });
  const reviews = $derived(lastWeeks.map((w) => ({ week: w, ...weekReview(ctx.page(weekPlace(w))) })).filter((r) => r.closed));
  /** This month's repeating tasks, each time placed (1.4.0). */
  const repeats = $derived(repeating(ctx.page('routines')).map((r) => ({ ...r, times: occurrences(r.rep, `${month}-01`, `${month}-31`) })).filter((r) => r.times.length));
  let placed = $state<Record<string, string>>({}); // "rid|key" → a day, or "skip"
  const at = (rid: string, o: { key: string; date: string | null }) => placed[`${rid}|${o.key}`] ?? o.date ?? 'list';
  onDestroy(() => (monthSide.summary = null));

  const word = (m: string) => monthName(m, ctx.today).split(' ')[0];
  const lastDoc = $derived(ctx.page(monthPlace(last)));
  const doc = $derived(ctx.page(monthPlace(month)));
  const lastTasks = $derived([...monthTop3(lastDoc), ...monthAlso(lastDoc)].map((e) => e.entry).filter((e) => e.mark === 'task'));
  const lastOpen = $derived(lastTasks.filter((e) => e.state === 'open'));
  const lastTargets = $derived(monthTargets(lastDoc).map((e) => e.entry));
  const openTargets = $derived(lastTargets.filter((e) => e.state === 'open'));
  const coming = $derived(futureMonth(ctx.page('future'), month).map((e) => e.entry).filter((e) => e.mark !== 'task' || e.state === 'open'));
  const already = $derived(monthTargets(doc).map((e) => e.entry).filter((e) => e.state === 'open'));
  const stale = $derived(staleIdeas(ctx.page('someday'), ctx.today));
  const running = $derived(routines(ctx.page('routines')).filter((r) => r.id));
  const intentions = $derived(ctx.prefs.shared.intentions);
  const laterMonths = $derived.by(() => {
    const list = [nextMonth(`${month}-01`)];
    while (list.length < 5) list.push(nextMonth(`${list.at(-1)}-01`));
    return list;
  });

  let targets = $state<Record<string, TargetChoice>>({});
  let carry = $state<Record<string, CarryChoice>>({});
  let future = $state<Record<string, FutureChoice>>({});
  let pause = $state<string[]>([]);
  let rhythms = $state<Record<string, string>>({});
  let ideas = $state<Record<string, 'keep' | 'plan' | 'letgo'>>({});
  const sd = (e: Entry) => ideas[e.id!] ?? 'keep';
  const waited = (e: Entry) => { const f = somedaySince(e)!; const [y, m] = ctx.today.split('-').map(Number); return (y - Number(f.slice(0, 4))) * 12 + m - Number(f.slice(5, 7)); };
  let focus = $state<string | null>(null);
  let newTargets = $state<string[]>([]);
  let writing = $state('');
  let pop = $state<string | null>(null);

  const t = (e: Entry) => targets[e.id!] ?? 'carry';
  const c = (e: Entry) => carry[e.id!] ?? 'carry';
  const f = (e: Entry) => future[e.id!] ?? 'month';
  const isMonth = (s: string) => /^\d{4}-\d{2}$/.test(s);
  const isDay = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s);
  /** The focus: chosen here, else this month's if set ahead, else last month's. */
  const chosenFocus = $derived(focus ?? ((doc && getMeta(doc, 'focus')) || (lastDoc && getMeta(lastDoc, 'focus')) || ''));

  const summary = $derived({
    month, last,
    targets: { reached: openTargets.filter((e) => t(e) === 'reached').length, carried: openTargets.filter((e) => t(e) === 'carry').length, dropped: openTargets.filter((e) => t(e) === 'drop').length },
    toMonth: [...lastOpen.filter((e) => c(e) === 'carry').map((e) => e.text), ...coming.filter((e) => f(e) === 'month').map((e) => e.text), ...stale.filter((e) => sd(e) === 'plan').map((e) => e.text)],
    later: [
      ...lastOpen.filter((e) => isMonth(c(e)) || c(e) === 'someday').map((e) => ({ text: e.text, where: c(e) === 'someday' ? 'Someday' : word(c(e)) })),
      ...coming.filter((e) => f(e) === 'next').map((e) => ({ text: e.text, where: word(nextMonth(`${month}-01`)) })),
    ],
    dropped: [...lastOpen.filter((e) => c(e) === 'drop').map((e) => e.text), ...stale.filter((e) => sd(e) === 'letgo').map((e) => e.text)],
    days: coming.filter((e) => isDay(f(e))).map((e) => ({ text: e.text, date: f(e) })),
    focus: chosenFocus,
    newTargets: newTargets.length + coming.filter((e) => f(e) === 'target').length + openTargets.filter((e) => t(e) === 'carry').length + already.length,
    paused: running.filter((r) => pause.includes(r.id!)).map((r) => r.text),
    repeats: repeats.reduce((n, r) => n + r.times.filter((o) => at(r.id, o) !== 'skip').length, 0),
  });
  $effect(() => void (monthSide.summary = summary));

  const numbers = $derived([
    { n: lastTasks.filter((e) => e.state === 'done').length, word: 'done' },
    { n: lastOpen.length, word: 'still open' },
    { n: picksOf(lastDoc).length, word: 'on the month' },
    { n: lastTargets.filter((e) => e.state === 'done').length, word: lastTargets.length ? `of ${lastTargets.length} ${lastTargets.length === 1 ? 'target' : 'targets'}` : 'targets' },
  ]);

  function addTarget() {
    if (writing.trim()) newTargets = [...newTargets, writing.trim()];
    writing = '';
  }
  async function finish() {
    await ctx.run('month.start', {
      month,
      targets: Object.fromEntries(openTargets.map((e) => [e.id!, t(e)])),
      carry: Object.fromEntries(lastOpen.map((e) => [e.id!, c(e)])),
      future: Object.fromEntries(coming.map((e) => [e.id!, f(e)])),
      someday: Object.fromEntries(stale.map((e) => [e.id!, sd(e)])),
      pause,
      rhythms: { ...rhythms },
      focus: chosenFocus,
      newTargets,
      repeats: repeats.flatMap((r) => r.times.filter((o) => at(r.id, o) !== 'skip').map((o) => ({ id: r.id, text: r.text, tag: r.entry.tag, key: o.key, month, date: at(r.id, o) === 'list' ? null : at(r.id, o) }))),
    });
    ctx.close();
  }
</script>

<div class="book-page">
  <div class="left">
    <BookHead tag="Start {word(month)}" tone="ritual" title="{word(last)} → {word(month)}" meta="about 3 minutes · nothing here is final" />

    <h3><b>1</b> {word(last)} <span>in one look</span></h3>
    <div class="numbers">
      {#each numbers as item (item.word)}<span><b>{item.n}</b>{item.word}</span>{/each}
    </div>
    <div class="scroll">
      {#if reviews.length}
        <h4>Your weeks</h4>
        {#each reviews as r (r.week)}
          <div class="wk">
            <span class="wn">{weekName(r.week)}</span>
            <span class="wl">
              {#each r.toward as text (text)}<span class="tw-up"><Icon name="arrow-up" size={12} weight="bold" />{text}</span>{/each}
              {#each r.away as text (text)}<span class="tw-down"><Icon name="arrow-down" size={12} weight="bold" />{text}</span>{/each}
              {#if !r.toward.length && !r.away.length}<span class="quiet">closed, nothing written</span>{/if}
            </span>
          </div>
        {/each}
      {/if}
      {#if openTargets.length}
        <h4>Targets</h4>
        {#each openTargets as entry (entry.id)}
          <div class="open">
            <p class="line"><span class="tg"></span><span class="tw"><span class="t">{entry.text}</span></span></p>
            <div class="seg" role="radiogroup" aria-label="What happened to {entry.text}">
              {#each [['reached', 'Reached'], ['carry', `Carry to ${word(month)}`], ['drop', 'Drop']] as [key, label] (key)}
                <button role="radio" aria-checked={t(entry) === key} class:on={t(entry) === key} onclick={() => (targets[entry.id!] = key as TargetChoice)}>{label}</button>
              {/each}
            </div>
          </div>
        {/each}
      {/if}

      <h3><b>2</b> Still open <span>where each one goes</span></h3>
      {#each lastOpen as entry (entry.id)}
        <div class="open">
          <p class="line"><span class="mk task"></span><span class="tw"><span class="t">{entry.text}</span>
            {#if (entry.moved ?? 0) >= 3}<span class="moved often">moved {entry.moved}× · still worth it?</span>
            {:else if isMonth(c(entry))}<span class="moved">→ {word(c(entry))}</span>{/if}</span></p>
          <div class="seg pop" role="radiogroup" aria-label="Where {entry.text} goes">
            <button role="radio" aria-checked={c(entry) === 'carry'} class:on={c(entry) === 'carry'} onclick={() => (carry[entry.id!] = 'carry')}>{word(month)}</button>
            <button role="radio" aria-checked={isMonth(c(entry))} class:on={isMonth(c(entry))} onclick={() => (pop = pop === entry.id ? null : entry.id!)}>Later…</button>
            <button role="radio" aria-checked={c(entry) === 'someday'} class:on={c(entry) === 'someday'} onclick={() => (carry[entry.id!] = 'someday')}>Someday</button>
            <button role="radio" aria-checked={c(entry) === 'drop'} class:on={c(entry) === 'drop'} onclick={() => (carry[entry.id!] = 'drop')}>Drop</button>
            {#if pop === entry.id}
              <Popover title="Which month" width={260} onclose={() => (pop = null)}>
                {#each laterMonths as m (m)}<button class="option" class:current={c(entry) === m} onclick={() => { carry[entry.id!] = m; pop = null; }}>{monthName(m, ctx.today)}</button>{/each}
              </Popover>
            {/if}
          </div>
        </div>
      {:else}
        <p class="none">Nothing left open in {word(last)}.</p>
      {/each}

      {#if stale.length}
        <h3><b>2b</b> Still wanted? <span>Someday ideas waiting 3+ months</span></h3>
        {#each stale as entry (entry.id)}
          <div class="open">
            <p class="line"><span class="mk task"></span><span class="tw"><span class="t">{entry.text}</span><span class="moved">waiting {waited(entry)} months</span></span></p>
            <div class="seg" role="radiogroup" aria-label="Is {entry.text} still wanted">
              {#each [['keep', 'Keep'], ['plan', `Plan for ${word(month)}`], ['letgo', 'Let go']] as [key, label] (key)}
                <button role="radio" aria-checked={sd(entry) === key} class:on={sd(entry) === key} onclick={() => (ideas[entry.id!] = key as 'keep' | 'plan' | 'letgo')}>{label}</button>
              {/each}
            </div>
          </div>
        {/each}
      {/if}
    </div>
  </div>

  <div class="right">
    <div class="rbody">
      <h3 class="first"><b>3</b> {word(month)} <span>from the Future log</span></h3>
      {#each coming as entry (entry.id)}
        <div class="open">
          <p class="line"><span class="mk"><MarkIcon mark={entry.mark} size={12} /></span><span class="tw"><span class="t">{entry.text}</span>
            {#if isDay(f(entry))}<span class="moved">→ {shortDate(f(entry))}</span>{/if}</span></p>
          <div class="seg pop" role="radiogroup" aria-label="Where {entry.text} goes">
            <button role="radio" aria-checked={f(entry) === 'month'} class:on={f(entry) === 'month'} onclick={() => (future[entry.id!] = 'month')}>On {word(month)}</button>
            {#if entry.mark === 'task'}<button role="radio" aria-checked={f(entry) === 'target'} class:on={f(entry) === 'target'} onclick={() => (future[entry.id!] = 'target')}>Target</button>{/if}
            <button role="radio" aria-checked={isDay(f(entry))} class:on={isDay(f(entry))} onclick={() => (pop = pop === `f${entry.id}` ? null : `f${entry.id}`)}>A day…</button>
            <button role="radio" aria-checked={f(entry) === 'next'} class:on={f(entry) === 'next'} onclick={() => (future[entry.id!] = 'next')}>Not yet</button>
            {#if pop === `f${entry.id}`}
              <Popover title="Which day" width={330} onclose={() => (pop = null)}>
                <DateDiamonds {month} today={ctx.today} size={32} selected={isDay(f(entry)) ? f(entry) : undefined} onpick={(d) => { future[entry.id!] = d; pop = null; }} />
              </Popover>
            {/if}
          </div>
        </div>
      {:else}
        <p class="none">Nothing waiting for {word(month)}.</p>
      {/each}

      {#if repeats.length}
        <h3><b>3b</b> Repeating in {word(month)} <span>each time on its day</span></h3>
        {#each repeats as r (r.id)}
          <div class="rep">
            <p class="line"><span class="mk task"></span><span class="t">{r.text}</span></p>
            <div class="times">
              {#each r.times as o (o.key)}
                {@const where = at(r.id, o)}
                <span class="anchor">
                  <button class="time" class:skip={where === 'skip'} aria-label="{r.text}: {where === 'skip' ? 'skipped' : where === 'list' ? `${word(month)}'s list` : shortDate(where)}, change"
                    onclick={() => (pop = pop === `r${r.id}${o.key}` ? null : `r${r.id}${o.key}`)}>{where === 'skip' ? 'skipped' : where === 'list' ? `${word(month)}'s list` : shortDate(where)}<Icon name="caret-down" size={12} weight="bold" /></button>
                  {#if pop === `r${r.id}${o.key}`}
                    <Popover title="{r.text}" width={330} onclose={() => (pop = null)}>
                      <DateDiamonds {month} today={ctx.today} size={32} selected={where !== 'skip' && where !== 'list' ? where : undefined} onpick={(d) => { placed[`${r.id}|${o.key}`] = d; pop = null; }} />
                      <div class="popkeys">
                        {#if !o.date}<button class:on={where === 'list'} onclick={() => { placed[`${r.id}|${o.key}`] = 'list'; pop = null; }}>{word(month)}'s list</button>{/if}
                        {#if where === 'skip'}<button onclick={() => { delete placed[`${r.id}|${o.key}`]; pop = null; }}>Bring back</button>
                        {:else}<button onclick={() => { placed[`${r.id}|${o.key}`] = 'skip'; pop = null; }}>Skip this time</button>{/if}
                      </div>
                    </Popover>
                  {/if}
                </span>
              {/each}
            </div>
          </div>
        {/each}
      {/if}

      <h3><b>4</b> {word(month)} <span>focus and targets</span></h3>
      <div class="row">
        <span class="what">Focus</span>
        <span class="focus" class:empty={!chosenFocus}>{chosenFocus || 'None yet'}</span>
        <span class="anchor">
          <button class="pbtn" onclick={() => (pop = pop === 'focus' ? null : 'focus')}>{chosenFocus ? 'Change' : 'Pick one'}<Icon name="caret-down" size={12} weight="bold" /></button>
          {#if pop === 'focus'}
            <Popover title="{word(month)}'s focus" width={380} onclose={() => (pop = null)}>
              {#each intentions as text (text)}<button class="option hand" class:current={text === chosenFocus} onclick={() => { focus = text; pop = null; }}>{text}</button>
              {:else}<p class="none">No intentions yet.</p>{/each}
              {#if chosenFocus}<button class="option" onclick={() => { focus = ''; pop = null; }}>No focus</button>{/if}
            </Popover>
          {/if}
        </span>
      </div>
      <div class="row top">
        <span class="what">Targets</span>
        <div class="tlist">
          {#each already as entry (entry.id)}<p class="tline"><span class="tg"></span>{entry.text}<span class="from">set ahead</span></p>{/each}
          {#each openTargets.filter((e) => t(e) === 'carry') as entry (entry.id)}<p class="tline"><span class="tg"></span>{entry.text}<span class="from">carried</span></p>{/each}
          {#each coming.filter((e) => f(e) === 'target') as entry (entry.id)}<p class="tline"><span class="tg"></span>{entry.text}<span class="from">from Future</span></p>{/each}
          {#each newTargets as text, i (i)}<p class="tline"><span class="tg"></span>{text}<button class="x" aria-label="Take it out" onclick={() => (newTargets = newTargets.filter((_, j) => j !== i))}><Icon name="x" size={12} weight="bold" /></button></p>{/each}
          <div class="write">
            <input bind:value={writing} placeholder="a milestone for {word(month)}…" onkeydown={(e) => e.key === 'Enter' && addTarget()} />
            <button class="pbtn" disabled={!writing.trim()} onclick={addTarget}><Icon name="plus" size={12} weight="bold" />Add a target</button>
          </div>
        </div>
      </div>
      {#if running.length}
        <div class="row top">
          <span class="what">Habits</span>
          <div class="tlist">
            {#each running as r (r.id)}
              {@const mode = pause.includes(r.id!) ? 'rest' : rhythms[r.id!] !== undefined ? 'change' : 'keep'}
              <div class="open">
                <p class="line small">{r.text}<span class="from">{rhythmLabel(parseRhythm(rhythms[r.id!] ?? r.rhythm))}</span></p>
                <div class="seg" role="radiogroup" aria-label="{r.text} next month">
                  <button role="radio" aria-checked={mode === 'keep'} class:on={mode === 'keep'} onclick={() => { pause = pause.filter((id) => id !== r.id); delete rhythms[r.id!]; }}>Keep</button>
                  <button role="radio" aria-checked={mode === 'change'} class:on={mode === 'change'} onclick={() => { pause = pause.filter((id) => id !== r.id); rhythms[r.id!] = rhythms[r.id!] ?? r.rhythm ?? 'daily'; }}>Change…</button>
                  <button role="radio" aria-checked={mode === 'rest'} class:on={mode === 'rest'} onclick={() => { delete rhythms[r.id!]; pause = [...pause.filter((id) => id !== r.id), r.id!]; }}>Rest</button>
                </div>
              </div>
              {#if mode === 'change'}<div class="picker"><RhythmPicker value={rhythms[r.id!]} onchange={(v) => (rhythms[r.id!] = v)} /></div>{/if}
            {/each}
          </div>
        </div>
      {/if}
    </div>

    <div class="keys">
      <span class="later"><Diamond size={70} keycap tone="glass" label="Later" below title="Later: back to the month, nothing is lost" onclick={() => ctx.close()}><Icon name="clock" size={20} weight="bold" /></Diamond></span>
      <span class="close"><Diamond size={124} keycap tone="purple" below label="Start {word(month)}" onclick={finish}><Icon name="sparkle" size={28} weight="bold" /></Diamond></span>
    </div>
  </div>
</div>

<style>
  .book-page { display: contents; --tone: var(--ritual-purple); --deep: var(--ritual-deep); }
  h3 { display: flex; align-items: baseline; gap: 8px; margin: 16px 0 6px; font: 700 14px var(--font-text); color: var(--deep); }
  h3.first { margin-top: 0; }
  h3 b { font-weight: 700; }
  h3 span { font: 500 12px var(--font-text); color: var(--ink-secondary); }
  h4 { margin: 8px 0 2px; font: 700 12px var(--font-text); color: var(--ink-secondary); }
  .numbers { display: flex; gap: 22px; margin-bottom: 4px; }
  .numbers span { display: grid; font: 600 12px var(--font-text); color: var(--ink-secondary); }
  .numbers b { font: 400 26px/1.1 var(--font-title); color: var(--ink-primary); }
  .scroll { min-height: 0; flex: 0 1 auto; overflow-y: auto; }
  .line { display: flex; align-items: center; gap: 12px; min-height: 28px; margin: 0; font: 500 16px var(--font-text); }
  .line.small { font-size: 14px; }
  .mk { flex: none; width: 16px; display: grid; place-items: center; color: var(--ink-secondary); }
  .mk.task::before { content: ''; width: 9px; height: 9px; transform: rotate(45deg); border: 1.5px solid var(--ink-primary); border-radius: 1.5px; }
  .tg { flex: none; width: 12px; height: 12px; margin: 0 2px; border: 1.5px solid var(--tone); border-radius: 50%; box-shadow: inset 0 0 0 2.5px var(--journal-paper), inset 0 0 0 6px var(--tone); }
  .none { margin: 4px 0; font: 500 14px var(--font-text); color: var(--ink-secondary); }
  .open { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: 10px; min-height: 36px; }
  .open .line { min-width: 0; }
  .open .line .tw { min-width: 0; display: grid; }
  .open .line .t { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .moved { line-height: 1.2; font: 600 12px var(--font-text); color: var(--deep); }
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
  .row.top .what { padding-top: 8px; }
  .focus { flex: 1; min-width: 0; font: 400 19px/1.25 var(--font-hand); color: var(--ink-primary); }
  .focus.empty { font: 500 14px var(--font-text); color: var(--ink-placeholder); }
  .anchor { position: relative; flex: none; }
  .tlist { flex: 1; min-width: 0; display: grid; gap: 2px; }
  .tline { display: flex; align-items: center; gap: 12px; min-height: 30px; margin: 0; font: 500 15px var(--font-text); }
  .from { margin-left: auto; font: 600 12px var(--font-text); color: var(--ink-secondary); }
  .picker { margin: 0 0 6px; }
  .x { margin-left: auto; width: 32px; height: 32px; display: grid; place-items: center; border: 1px solid var(--line-default); border-radius: var(--radius-chip); background: none; cursor: pointer; color: var(--ink-secondary); }
  .write { display: flex; gap: 8px; align-items: center; padding: 4px 0; }
  .write input { flex: 1; min-width: 0; height: 32px; padding: 0 8px; border: 1px dashed var(--tone); border-radius: var(--radius-chip); background: var(--bg-surface); color: var(--ink-primary); font: 500 15px var(--font-text); }
  .pbtn { display: inline-flex; align-items: center; gap: 4px; height: 32px; padding: 0 8px; border: 1px solid var(--line-default); border-radius: 7px; background: none; cursor: pointer; font: 700 12px var(--font-text); color: var(--ink-secondary); white-space: nowrap; }
  .pbtn:hover:not(:disabled) { border-color: var(--tone); color: var(--deep); }
  .pbtn:disabled { color: var(--ink-placeholder); cursor: default; }
  .option { display: block; width: 100%; min-height: 32px; padding: 6px 8px; border: none; border-radius: var(--radius-button); background: none; cursor: pointer; font: 600 13px var(--font-text); color: var(--ink-primary); text-align: left; }
  .option.hand { font: 400 17px/1.25 var(--font-hand); }
  .option:hover, .option.current { background: var(--ritual-soft); }
  .keys { position: absolute; right: 30px; bottom: 44px; display: flex; align-items: flex-end; gap: 12px; }
  .later { margin-bottom: 6px; }
  .wk { display: flex; gap: 10px; padding: 3px 0; }
  .wn { width: 62px; flex: none; padding-top: 2px; font: 700 12px var(--font-text); color: var(--deep); }
  .wl { flex: 1; min-width: 0; display: grid; gap: 2px; font: 500 14px/1.35 var(--font-text); color: var(--ink-primary); }
  .wl span { display: flex; gap: 6px; align-items: baseline; }
  .tw-up :global(svg) { flex: none; color: var(--done-text); }
  .tw-down :global(svg) { flex: none; color: var(--signal-red); }
  .wl .quiet { color: var(--ink-secondary); font-size: 13px; }
  .rep { display: grid; gap: 4px; padding: 4px 0; }
  .rep .line .t { flex: 1; min-width: 0; }
  .times { display: flex; flex-wrap: wrap; gap: 4px; padding-left: 28px; }
  .time { display: inline-flex; align-items: center; gap: 4px; height: 32px; padding: 0 10px; border: 1px solid var(--line-default); border-radius: 16px; background: var(--bg-surface); cursor: pointer; font: 600 12px var(--font-text); color: var(--deep); }
  .time:hover { border-color: var(--tone); }
  .time.skip { color: var(--ink-placeholder); text-decoration: line-through; }
  .popkeys { display: flex; gap: 6px; margin-top: 8px; }
  .popkeys button { height: 32px; padding: 0 10px; border: 1px solid var(--line-default); border-radius: var(--radius-chip); background: var(--bg-surface); cursor: pointer; font: 600 12px var(--font-text); color: var(--ink-secondary); }
  .popkeys button.on { border-color: var(--tone); color: var(--deep); }
</style>
