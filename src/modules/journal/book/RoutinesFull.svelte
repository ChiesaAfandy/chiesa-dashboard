<script lang="ts">
  // Routines · Full page (1.2.8, R9 §11, mock 29 Nov). Two kinds, as in Chiesa's notebook:
  //   Daily reminders  the small things you forget (vitamins 3× a day, the plants): a nudge at the
  //                    time and a tick on the Day page; nothing tracked.
  //   Habits           what you're building (workout, reading, drawing): tracked on the month; a missed
  //                    planned day gets a replacement. The method: at most three (a soft limit), and
  //                    decide again each month (Start the month).
  //   Repeating tasks  duties that come back (wages on the 25th, the motorcycle once a month): real tasks
  //                    on their days, written by Start the month (1.4.0).
  // Left: the three lists and Resting, each with visible Edit and Pause, and the add line.
  // Right: this month's habit grid (1 → last, no sideways scroll) and the numbers.
  import type { PageProps } from '../../../core/modules';
  import { addDays, dateOf } from '../../../core/rules/time';
  import BookHead from '../parts/BookHead.svelte';
  import RhythmPicker from '../parts/RhythmPicker.svelte';
  import RoutineLine from '../parts/RoutineLine.svelte';
  import Section from '../parts/Section.svelte';
  import TimesPicker from '../parts/TimesPicker.svelte';
  import ScrollArea from '../../../ui/ScrollArea.svelte';
  import { isOnTrack, parseRhythm, splitRhythm } from '../rules/routines';
  import { pausedRoutines, reminders, repeating, routines, tickState, tickedIn } from '../lists';
  import RepeatBuilder from '../parts/RepeatBuilder.svelte';
  import { formatRepeat, occurrences, parseRepeat } from '../rules/repeat';
  import { monthPlace } from '../../../core/places';
  import { getMeta } from '../../../core/format/doc';

  let { ctx }: PageProps = $props();
  const month = $derived(ctx.today.slice(0, 7));
  const dates = $derived.by(() => {
    const all: string[] = [];
    for (let d = `${month}-01`; d.startsWith(month); d = addDays(d, 1)) all.push(d);
    return all;
  });
  $effect(() => {
    void ctx.ensurePage('routines');
    void ctx.ensurePage(monthPlace(month));
    for (let i = -6; i < dates.length; i++) void ctx.ensureDay(i < 0 ? addDays(dates[0], i) : dates[i]);
  });
  const doc = $derived(ctx.page('routines'));
  const remind = $derived(reminders(doc).filter((r) => r.id));
  const habits = $derived(routines(doc).filter((r) => r.id));
  const repeats = $derived(repeating(doc));
  const resting = $derived(pausedRoutines(doc).filter((r) => r.id));
  const ticked = (id: string) => (d: string) => tickedIn(ctx.day(d), id);
  const onTrack = $derived(habits.filter((h) => parseRhythm(h.rhythm).kind !== 'whenever' && isOnTrack(parseRhythm(h.rhythm), ctx.today, ticked(h.id!))).length);
  const meta = $derived(`${remind.length} ${remind.length === 1 ? 'reminder' : 'reminders'} · ${habits.length} ${habits.length === 1 ? 'habit' : 'habits'}${habits.length ? ` · ${onTrack} of ${habits.length} on track this week` : ''}${repeats.length ? ` · ${repeats.length} repeating` : ''}`);

  // The month's numbers.
  const numbers = $derived.by(() => {
    void ctx.version;
    let habitDays = 0, replaced = 0, remindersTicked = 0;
    for (const d of dates) {
      if (d > ctx.today) break;
      for (const h of habits) {
        if (tickedIn(ctx.day(d), h.id!)) habitDays++;
        if (tickState(ctx.day(d), h.id!) === 'moved') replaced++;
      }
      for (const r of remind) {
        const { times } = splitRhythm(r.rhythm);
        for (const id of times.length ? times.map((t) => `${r.id}-${t.replace('.', '')}`) : [r.id!]) if (tickedIn(ctx.day(d), id)) remindersTicked++;
      }
    }
    return { habitDays, replaced, remindersTicked };
  });
  const cell = (id: string, d: string) => tickState(ctx.day(d), id);

  // The add line.
  let kind = $state<'reminder' | 'habit' | 'repeat'>('reminder');
  let rule = $state('');
  $effect(() => { if (!rule) rule = formatRepeat({ every: 1, unit: 'm', on: { kind: 'date', day: Number(ctx.today.slice(8)) }, ahead: 0, start: ctx.today }); });
  // A repeating task added once the month has started: also this month's times from today (Start the month did the rest).
  const thisMonthTimes = $derived(kind === 'repeat' && rule ? occurrences(parseRepeat(rule, ctx.today), ctx.today, `${month}-31`).filter((o) => o.date || o.month === month) : []);
  const monthDoc = $derived(ctx.page(monthPlace(month)));
  const monthStarted = $derived(!!monthDoc && !!getMeta(monthDoc, 'started'));
  let alsoNow = $state(true);
  let name = $state('');
  let rhythm = $state('daily');
  let times = $state<string[]>([]);
  let asking = $state(false);
  let editing = $state<string | null>(null);
  function add(force = false) {
    if (!name.trim()) return;
    if (kind === 'habit' && habits.length >= 3 && !force) { asking = true; return; }
    void ctx.run('routine.add', kind === 'repeat' ? { text: name, rhythm: rule, kind, thisMonth: alsoNow && thisMonthTimes.length > 0 } : { text: name, rhythm, kind, times });
    name = '';
    times = [];
    asking = false;
  }
  async function restAndAdd(id: string) {
    await ctx.run('routine.pause', { id });
    add(true);
  }
  const letter = (d: string) => 'SMTWTFS'[dateOf(d).getDay()];
</script>

<div class="book-page">
  <div class="left">
    <BookHead tag="Routines" title="Routines" {meta} />
    <ScrollArea>
      <div class="rows" data-rows role="list">
        <h3 class="group">Daily reminders</h3>
        {#each remind as r (r.id)}
          <RoutineLine routine={r} {ctx} editing={editing === r.id} onedit={(on) => (editing = on ? r.id! : null)} />
        {:else}<p class="nothing">None yet.</p>{/each}
        <h3 class="group">Habits</h3>
        {#each habits as h (h.id)}
          <RoutineLine routine={h} {ctx} editing={editing === h.id} onedit={(on) => (editing = on ? h.id! : null)} />
        {:else}<p class="nothing">None yet.</p>{/each}
        <h3 class="group">Repeating tasks</h3>
        {#each repeats as r (r.id)}
          <RoutineLine routine={r.entry} {ctx} editing={editing === r.id} onedit={(on) => (editing = on ? r.id : null)} />
        {:else}<p class="nothing">None yet.</p>{/each}
        {#if resting.length}
          <h3 class="group">Resting</h3>
          {#each resting as r (r.id)}<RoutineLine routine={r} {ctx} resting editing={false} onedit={() => {}} />{/each}
        {/if}
      </div>
      {#snippet footer()}
        <div class="add">
          {#if asking}
            <div class="ask">
              <span>You have {habits.length} habits. Rest one, so you build three at a time?</span>
              <span class="opts">
                {#each habits as h (h.id)}<button onclick={() => restAndAdd(h.id!)}>Rest {h.text}</button>{/each}
                <button class="quiet" onclick={() => add(true)}>Add anyway</button>
              </span>
            </div>
          {/if}
          <div class="line1">
            <span class="seg" role="radiogroup" aria-label="Reminder, habit or repeating task">
              <button role="radio" aria-checked={kind === 'reminder'} class:on={kind === 'reminder'} onclick={() => (kind = 'reminder')}>Reminder</button>
              <button role="radio" aria-checked={kind === 'habit'} class:on={kind === 'habit'} onclick={() => (kind = 'habit')}>Habit</button>
              <button role="radio" aria-checked={kind === 'repeat'} class:on={kind === 'repeat'} onclick={() => (kind = 'repeat')}>Repeating</button>
            </span>
            <input bind:value={name} placeholder={kind === 'reminder' ? 'name a reminder…' : kind === 'habit' ? 'name a habit…' : 'name a repeating task…'} onkeydown={(e) => e.key === 'Enter' && add()} />
            <button class="go" disabled={!name.trim()} onclick={() => add()}>Add</button>
          </div>
          {#if kind === 'repeat'}
            <RepeatBuilder value={rule} today={ctx.today} onchange={(v) => (rule = v)} />
            {#if monthStarted && thisMonthTimes.length}
              <button class="also" class:on={alsoNow} aria-pressed={alsoNow} onclick={() => (alsoNow = !alsoNow)}><i></i>Also this month ({thisMonthTimes.length === 1 ? (thisMonthTimes[0].date ? dateOf(thisMonthTimes[0].date).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }) : "the month's list") : `${thisMonthTimes.length} times`})</button>
            {/if}
          {:else}
            <RhythmPicker value={rhythm} onchange={(v) => (rhythm = v)} />
            {#if kind === 'reminder'}<TimesPicker {times} onchange={(t) => (times = t)} />{/if}
          {/if}
        </div>
      {/snippet}
    </ScrollArea>
  </div>

  <div class="right">
    <ScrollArea>
      <Section title="Habits · {dateOf(`${month}-01`).toLocaleDateString('en-GB', { month: 'long' })}" />
      {#if habits.length}
        <!-- Two halves (1–15, 16–end) so each day is about 24 px wide to click (30 Nov). -->
        {#each [dates.slice(0, 15), dates.slice(15)] as part, half (half)}
          <div class="grid" style:--days={16}>
            <span></span>
            {#each part as d (d)}<span class="head" class:today={d === ctx.today} class:week={letter(d) === 'M'}>{Number(d.slice(8))}</span>{/each}
            {#if part.length < 16}<span></span>{/if}
            {#each habits as h (h.id)}
              <span class="gname">{h.text}</span>
              {#each part as d (d)}
                {@const state = cell(h.id!, d)}
                {#if d <= ctx.today}
                  <button class="c {state ?? ''}" class:today={d === ctx.today} aria-label="{h.text} · {d}" aria-pressed={state === 'done'}
                    onclick={() => ctx.run('routine.tick', { date: d, id: h.id, text: h.text })}><i></i></button>
                {:else}
                  <span class="c ahead {state ?? ''}"><i></i></span>
                {/if}
              {/each}
              {#if part.length < 16}<span></span>{/if}
            {/each}
          </div>
        {/each}
        <div class="legend"><span><i class="done"></i>done</span><span><i></i>not done</span><span><i class="planned"></i>a replacement day</span><span><i class="moved"></i>moved</span></div>
      {:else}
        <p class="nothing">Add a habit to see its month here.</p>
      {/if}
      <Section title="This month in numbers" />
      <div class="numbers">
        <span><b>{numbers.habitDays}</b>habit days</span>
        <span><b>{numbers.replaced}</b>replacement days</span>
        <span><b>{numbers.remindersTicked}</b>reminders ticked</span>
      </div>
    </ScrollArea>
  </div>
</div>

<style>
  .book-page { display: contents; }
  .rows { display: grid; gap: 2px; padding: 2px 0 4px; }
  .group { margin: 12px 0 2px; font: 700 12px var(--font-text); color: var(--ink-secondary); }
  .group:first-child { margin-top: 2px; }
  .nothing { margin: 4px 4px 8px; font: 500 14px var(--font-text); color: var(--ink-placeholder); }
  .add { display: grid; gap: 8px; padding: 10px; border: 1px dashed var(--line-default); border-radius: var(--radius-row); background: var(--bg-surface); }
  .line1 { display: flex; align-items: center; gap: 8px; }
  .line1 input { flex: 1; min-width: 0; height: 32px; padding: 0 8px; border: 0; background: none; color: var(--ink-primary); font: 500 15px var(--font-text); }
  .seg { display: inline-flex; border: 1px solid var(--line-default); border-radius: var(--radius-chip); overflow: hidden; }
  .seg button { height: 32px; padding: 0 10px; border: 0; background: none; cursor: pointer; font: 700 12px var(--font-text); color: var(--ink-secondary); }
  .seg button.on { background: var(--accent-sky-soft); color: var(--accent-sky-deep); }
  .go { height: 32px; padding: 0 14px; border: 0; border-radius: var(--radius-chip); background: var(--accent-sky); cursor: pointer; font: 700 12px var(--font-text); color: var(--ink-on-fill); }
  .go:disabled { opacity: 0.5; cursor: default; }
  .ask { display: grid; gap: 6px; padding: 8px; border-radius: var(--radius-chip); background: var(--accent-sky-soft); font: 500 13px var(--font-text); color: var(--ink-primary); }
  .opts { display: flex; flex-wrap: wrap; gap: 4px; }
  .opts button { height: 32px; padding: 0 9px; border: 1px solid var(--line-default); border-radius: var(--radius-chip); background: var(--bg-surface); cursor: pointer; font: 700 12px var(--font-text); color: var(--accent-sky-deep); }
  .opts button.quiet { color: var(--ink-secondary); }
  .grid { display: grid; grid-template-columns: 104px repeat(var(--days), minmax(0, 1fr)); align-items: center; row-gap: 0; margin: 4px 0 12px; }
  .head { position: relative; height: 16px; font: 600 12px/16px var(--font-text); color: var(--ink-secondary); text-align: center; white-space: nowrap; overflow: visible; }
  .head.week { box-shadow: inset 1px 0 0 var(--line-soft); }
  .head.today { color: var(--accent-sky-deep); font-weight: 700; }
  .gname { font: 600 12px var(--font-text); color: var(--ink-primary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; padding-right: 4px; }
  /* 32 px tall, about 24 px wide (half a month per grid, 30 Nov). */
  .c { display: grid; place-items: center; height: 32px; padding: 0; border: 0; border-radius: 4px; background: none; cursor: pointer; }
  .c.today { background: var(--accent-sky-soft); }
  .c.ahead { cursor: default; opacity: 0.5; }
  .c i, .legend i { width: 9px; height: 9px; transform: rotate(45deg); border: 1.5px solid var(--line-default); border-radius: 1.5px; }
  .c.done i, .legend i.done { background: var(--accent-sky); border-color: var(--accent-sky); }
  .c.planned i, .legend i.planned { border: 1.5px dashed var(--accent-sky); }
  .c.moved i, .legend i.moved { background: var(--ritual-purple); border-color: var(--ritual-purple); }
  .c.skipped i { border-color: var(--ink-placeholder); opacity: 0.4; }
  button.c:hover i { border-color: var(--accent-sky); }
  .legend { display: flex; flex-wrap: wrap; gap: 14px; margin: 2px 0 8px 104px; font: 500 12px var(--font-text); color: var(--ink-secondary); }
  .legend span { display: inline-flex; align-items: center; gap: 8px; }
  .numbers { display: flex; flex-wrap: wrap; gap: 8px 22px; margin: 2px 0 8px; }
  .numbers span { display: grid; font: 600 12px var(--font-text); color: var(--ink-secondary); }
  .numbers b { font: 400 30px/1.1 var(--font-title); color: var(--ink-primary); }
  .also { justify-self: start; display: inline-flex; align-items: center; gap: 8px; height: 32px; padding: 0 12px 0 10px; border: 1px solid var(--line-default); border-radius: 16px; background: var(--bg-surface); cursor: pointer; font: 600 12px var(--font-text); color: var(--ink-secondary); }
  .also i { width: 12px; height: 12px; border: 1.5px solid var(--line-default); border-radius: 3px; }
  .also.on { border-color: var(--accent-sky); color: var(--accent-sky-deep); }
  .also.on i { border-color: var(--accent-sky); background: var(--accent-sky); }
</style>
