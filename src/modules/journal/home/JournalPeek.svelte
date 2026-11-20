<script lang="ts">
  import { showTime } from '../../../core/rules/showtime.svelte';
  import Icon from '../../../ui/Icon.svelte';
  // The Journal's peek pages (level 1, Figma "Home · quick view"): Timeline ·
  // Day · Month · Future · Someday · Routines. The core draws the pager
  // around them (features/home/Peek.svelte); widgets never scroll: a few
  // rows, then "+N more".
  //
  // Timeline and Day follow the day picked on the other side (the Calendar,
  // ⇄ linked): Thu 19 picked there shows Thu 19's log here.
  import { counts, isClosed, log } from '../../../core/format/day';
  import type { DateItem, PageContext } from '../../../core/modules';
  import { addDays, isoDate, monthName, nextMonth, shortDate } from '../../../core/rules/time';
  import DateRow from '../parts/DateRow.svelte';
  import Row from '../parts/Row.svelte';
  import TimelineList from '../parts/TimelineList.svelte';
  import { buildTimeline } from '../parts/timeline';
  import { futureMonth, routines, someday, tickedIn } from '../lists';
  import { isDue, isOnTrack, parseRhythm } from '../rules/routines';

  let { ctx, id }: { ctx: PageContext; id: string } = $props();
  const MAX = 5;

  const today = $derived(ctx.today);
  const doc = $derived(ctx.day(today));
  // The day shown by Timeline and Day: today, or the one picked on the other side.
  const day = $derived(ctx.linked.day ?? ctx.view.sheetDay.journal ?? today); // linked, or opened on a day (Search)
  const shown = $derived(ctx.day(day));
  const other = $derived(day !== today);
  $effect(() => void ctx.ensureDay(day));
  // A day picked while another page is up: switch to Day, which shows it.
  $effect(() => {
    if (ctx.linked.day && id !== 'day' && id !== 'timeline') ctx.peek('journal', 'day');
  });
  const backToToday = () => ctx.linked.pick(today);
  /** The first MAX lines, or the MAX ending at the line opened from Search, so it shows. */
  function visible<T extends { entry: { id?: string } }>(lines: T[]): T[] {
    const at = lines.findIndex((l) => l.entry.id === ctx.view.sheetHighlight);
    return at >= MAX ? lines.slice(at - MAX + 1, at + 1) : lines.slice(0, MAX);
  }

  $effect(() => {
    void ctx.ensurePage('future');
    void ctx.ensurePage('someday');
    void ctx.ensurePage('routines');
    for (let back = 1; back < 7; back++) void ctx.ensureDay(addDays(today, -back));
  });

  let coming = $state<DateItem[]>([]);
  $effect(() => {
    if (id !== 'month') return;
    void ctx.version;
    const month = today.slice(0, 7);
    const last = isoDate(new Date(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0, 12));
    void ctx.between(addDays(today, 1), last).then((items) => (coming = items));
  });

  const timeline = $derived(
    other
      ? // Another day: its whole timeline, no "now" line; all past or all ahead.
        buildTimeline(shown, ctx.now, ctx.clock, { closed: shown ? isClosed(shown) : false })
          .filter((i) => i.kind !== 'now')
          .map((i) => ({ ...i, past: day < today, soon: undefined }))
      : buildTimeline(doc, ctx.now, ctx.clock, { from: 'now', closed: doc ? isClosed(doc) : false }),
  );
  const rest = $derived(shown ? log(shown).filter((e) => e.entry.indent === 0) : []);
  const next = $derived(nextMonth(today));
  const futureLines = $derived(futureMonth(ctx.page('future'), next));
  const ideas = $derived(someday(ctx.page('someday')).ideas);
  const ticked = (rid: string) => (d: string) => tickedIn(ctx.day(d), rid);
  const allRoutines = $derived(routines(ctx.page('routines')).filter((r) => r.id));
  const due = $derived(allRoutines.filter((r) => isDue(parseRhythm(r.rhythm), today, ticked(r.id!))));
  const onTrack = $derived(allRoutines.filter((r) => parseRhythm(r.rhythm).kind !== 'whenever' && isOnTrack(parseRhythm(r.rhythm), today, ticked(r.id!))).length);
  const counted = $derived(allRoutines.filter((r) => parseRhythm(r.rhythm).kind !== 'whenever').length);

  const openPanel = () => ctx.open('journal', id, other && (id === 'day' || id === 'timeline') ? day : undefined);
  const run = (name: string, params: unknown) => ctx.run(name, params);
</script>

  {#if id === 'timeline'}
    {#if other}
      <h2>{shortDate(day)} <span><button class="today" onclick={backToToday}>‹ Back to today</button></span></h2>
    {:else}
      <h2 class="label">Rest of today <span>until {showTime(ctx.clock.lightsOut)}</span></h2>
    {/if}
    <TimelineList items={timeline.slice(0, MAX)} compact />
  {:else if id === 'day'}
    {#if other}
      <h2>{shortDate(day)} · the log <span>{shown ? counts(shown).logged : 0} logged · <button class="today" onclick={backToToday}>‹ Today</button></span></h2>
    {:else}
      <h2>Today · the rest of the log <span>{shortDate(today).replace(/ \w+$/, '')} · {doc ? counts(doc).logged : 0} logged</span></h2>
    {/if}
    <div class="rows">
      {#each visible(rest) as { entry } (entry.id)}
        <Row {entry} {today} highlight={entry.id === ctx.view.sheetHighlight} onopen={() => ctx.open('journal', 'day', day)} ontoggle={() => run('entry.done', { date: day, id: entry.id })} />
      {:else}
        <p class="nothing">{other ? 'Nothing written for this day yet.' : 'Nothing in the log yet. Press + on the Today card.'}</p>
      {/each}
    </div>
    {#if rest.length > MAX}<button class="btn small quiet more" onclick={openPanel}>+{rest.length - MAX} more · Expand<Icon name="arrows-out-simple" size={13} weight="bold" /></button>{/if}
  {:else if id === 'month'}
    <h2>{monthName(today.slice(0, 7), today)} · coming up <span>{coming.length} planned</span></h2>
    <div class="rows">
      {#each coming.slice(0, MAX) as item (item.date + item.title + (item.id ?? ''))}
        <DateRow {item} onopen={() => ctx.linked.pick(item.date) || ctx.open('journal', 'day', item.date)} />
      {:else}
        <p class="nothing">Nothing planned on a date for the rest of the month.</p>
      {/each}
    </div>
  {:else if id === 'future'}
    <h2>Next month · {monthName(next, today)} <span>{futureLines.length} waiting</span></h2>
    <div class="rows">
      {#each visible(futureLines) as { entry } (entry.id)}<Row {entry} {today} highlight={entry.id === ctx.view.sheetHighlight} onopen={openPanel} />{:else}<p class="nothing">Nothing planned for {monthName(next, today)} yet.</p>{/each}
    </div>
  {:else if id === 'someday'}
    <h2>Someday <span>{ideas.length} ideas</span></h2>
    <div class="rows">
      {#each visible(ideas) as { entry } (entry.id)}<Row {entry} {today} highlight={entry.id === ctx.view.sheetHighlight} onopen={openPanel} />{:else}<p class="nothing">No ideas yet.</p>{/each}
    </div>
  {:else}
    <h2>Routines today <span>{counted ? `${onTrack} of ${counted} on track` : ''}</span></h2>
    <div class="ticks">
      {#each due as routine (routine.id)}
        {@const done = tickedIn(doc, routine.id!)}
        <button class="tick" class:done onclick={() => run('routine.tick', { date: today, id: routine.id, text: routine.text })}><i></i>{routine.text}</button>
      {:else}
        <p class="nothing">No routines asked for today.</p>
      {/each}
    </div>
  {/if}

<style>
  h2 { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; margin: 0 0 8px; font: 500 19px/1.2 var(--font-title); }
  h2 span { font: 500 12px var(--font-text); color: var(--ink-secondary); }
  h2.label { justify-content: flex-start; font: 600 13px var(--font-text); color: var(--ink-secondary); }
  .rows :global(.row) { min-height: 32px; font-size: 15px; }
  .rows :global(.row .mark) { width: 26px; height: 26px; }
  .nothing { margin: 6px 2px; font: 500 14px var(--font-text); color: var(--ink-secondary); }
  .today { padding: 0; border: none; background: none; cursor: pointer; font: 700 12px var(--font-text); color: var(--accent-sky-deep); }
  .more { margin-top: 6px; }
  .ticks { display: flex; flex-wrap: wrap; gap: 6px; }
  .tick { display: inline-flex; align-items: center; gap: 8px; height: 30px; padding: 0 12px 0 10px; border: 1px solid var(--line-default); border-radius: 15px; background: var(--bg-surface); cursor: pointer; font: 600 13px var(--font-text); color: var(--ink-primary); }
  .tick i { width: 8px; height: 8px; transform: rotate(45deg); border: 1.5px solid var(--ink-primary); border-radius: 1.5px; }
  .tick.done { color: var(--ink-secondary); }
  .tick.done i { background: var(--accent-sky); border-color: var(--accent-sky); }
</style>
