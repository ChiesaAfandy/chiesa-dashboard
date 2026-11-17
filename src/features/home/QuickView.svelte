<script lang="ts">
  // The quick view (level 1, Figma "Home · quick view"): a glass card under the
  // Today card. Clicking the Today card opens it on Day, the class chip on
  // Timeline. ‹ n/6 › flips through Timeline · Day · Month · Future · Someday ·
  // Routines; "Open panel ›" goes up to that page in the Panel. Widgets never
  // scroll: a few rows, then "+N more".
  import { pageCtx, run } from '../../boot.svelte';
  import { counts, isClosed, log } from '../../core/format/day';
  import type { DateItem } from '../../core/modules';
  import { isDue, isOnTrack, parseRhythm } from '../../core/rules/routines';
  import { addDays, isoDate, monthName, nextMonth, shortDate } from '../../core/rules/time';
  import DateRow from '../../journal/DateRow.svelte';
  import Row from '../../journal/Row.svelte';
  import TimelineList from '../../journal/TimelineList.svelte';
  import { buildTimeline } from '../../journal/timeline';
  import { futureMonth, routines, someday, tickedIn } from '../../modules/journal/lists';
  import { clock } from '../../state/clock.svelte';
  import { journal } from '../../state/journal.svelte';
  import { settings } from '../../state/settings.svelte';
  import { ui } from '../../state/ui.svelte';

  const PAGES = [
    { id: 'timeline', name: 'Timeline' },
    { id: 'day', name: 'Day' },
    { id: 'month', name: 'Month' },
    { id: 'future', name: 'Future' },
    { id: 'someday', name: 'Someday' },
    { id: 'routines', name: 'Routines' },
  ];
  const MAX = 5;

  const index = $derived(ui.quick ?? 0);
  const page = $derived(PAGES[index]);
  const today = $derived(journal.today);
  const doc = $derived(journal.days[today]);

  $effect(() => {
    if (ui.quick === null) return;
    void pageCtx.ensurePage('future');
    void pageCtx.ensurePage('someday');
    void pageCtx.ensurePage('routines');
    for (let back = 1; back < 7; back++) void pageCtx.ensureDay(addDays(today, -back));
  });

  let coming = $state<DateItem[]>([]);
  $effect(() => {
    if (ui.quick !== 2) return;
    void journal.version;
    const month = today.slice(0, 7);
    const last = isoDate(new Date(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0, 12));
    void pageCtx.between(addDays(today, 1), last).then((items) => (coming = items));
  });

  const timeline = $derived(buildTimeline(doc, clock.now, settings.clock, { from: 'now', closed: doc ? isClosed(doc) : false }));
  const rest = $derived(doc ? log(doc).filter((e) => e.entry.indent === 0) : []);
  const next = $derived(nextMonth(today));
  const futureLines = $derived(futureMonth(journal.pages['future'], next));
  const ideas = $derived(someday(journal.pages['someday']).ideas);
  const ticked = (id: string) => (d: string) => tickedIn(journal.days[d], id);
  const allRoutines = $derived(routines(journal.pages['routines']).filter((r) => r.id));
  const due = $derived(allRoutines.filter((r) => isDue(parseRhythm(r.rhythm), today, ticked(r.id!))));
  const onTrack = $derived(allRoutines.filter((r) => parseRhythm(r.rhythm).kind !== 'whenever' && isOnTrack(parseRhythm(r.rhythm), today, ticked(r.id!))).length);
  const counted = $derived(allRoutines.filter((r) => parseRhythm(r.rhythm).kind !== 'whenever').length);

  const flip = (by: number) => (ui.quick = (index + by + PAGES.length) % PAGES.length);
  const openPanel = () => pageCtx.open('journal', page.id);
</script>

{#if ui.quick !== null && !ui.adding && !ui.ritual}
  <section class="quick" data-hit aria-label="Quick view · {page.name}">
    <header>
      <span class="level" aria-label="Level 1 of 3"><i class="on"></i><i></i><i></i></span>
      <button class="grow" onclick={openPanel}>Open panel ›</button>
      <button class="close" onclick={() => (ui.quick = null)}>✕ Close <kbd>Esc</kbd></button>
    </header>

    <div class="body">
      {#if page.id === 'timeline'}
        <h2 class="label">Rest of today <span>until {settings.clock.lightsOut.replace(':', '.')}</span></h2>
        <TimelineList items={timeline.slice(0, MAX)} compact />
      {:else if page.id === 'day'}
        <h2>Today · the rest of the log <span>{shortDate(today).replace(/ \w+$/, '')} · {doc ? counts(doc).logged : 0} logged</span></h2>
        <div class="rows">
          {#each rest.slice(0, MAX) as { entry } (entry.id)}
            <Row {entry} {today} onopen={openPanel} ontoggle={() => run('entry.done', { date: today, id: entry.id })} />
          {:else}
            <p class="nothing">Nothing in the log yet. Press + on the Today card.</p>
          {/each}
        </div>
        {#if rest.length > MAX}<button class="more" onclick={openPanel}>+{rest.length - MAX} more · Open panel ›</button>{/if}
      {:else if page.id === 'month'}
        <h2>{monthName(today.slice(0, 7), today)} · coming up <span>{coming.length} planned</span></h2>
        <div class="rows">
          {#each coming.slice(0, MAX) as item (item.date + item.title + (item.id ?? ''))}
            <DateRow {item} onopen={() => pageCtx.open('journal', 'day', item.date)} />
          {:else}
            <p class="nothing">Nothing planned on a date for the rest of the month.</p>
          {/each}
        </div>
      {:else if page.id === 'future'}
        <h2>Next month · {monthName(next, today)} <span>{futureLines.length} waiting</span></h2>
        <div class="rows">
          {#each futureLines.slice(0, MAX) as { entry } (entry.id)}<Row {entry} {today} onopen={openPanel} />{:else}<p class="nothing">Nothing planned for {monthName(next, today)} yet.</p>{/each}
        </div>
      {:else if page.id === 'someday'}
        <h2>Someday <span>{ideas.length} ideas</span></h2>
        <div class="rows">
          {#each ideas.slice(0, MAX) as { entry } (entry.id)}<Row {entry} {today} onopen={openPanel} />{:else}<p class="nothing">No ideas yet.</p>{/each}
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
    </div>

    <footer>
      <button onclick={() => flip(-1)} aria-label="Previous page">‹</button>
      <span>{index + 1} / {PAGES.length}</span>
      <button onclick={() => flip(1)} aria-label="Next page">›</button>
    </footer>
  </section>
{/if}

<style>
  .quick {
    position: relative;
    height: 330px;
    display: flex;
    flex-direction: column;
    padding: 12px 18px 12px 20px;
    background: rgb(255 255 255 / 0.94);
    border: 1px solid var(--line-soft);
    border-radius: var(--radius-glass);
    box-shadow: var(--shadow-card);
    animation: rise var(--motion-base) ease-out;
  }
  header { display: flex; align-items: center; gap: 10px; }
  .level { display: flex; gap: 4px; }
  .level i { width: 7px; height: 7px; transform: rotate(45deg); border: 1px solid var(--line-default); background: var(--bg-surface); border-radius: 1px; }
  .level i.on { background: var(--accent-sky); border-color: var(--accent-sky); }
  .grow { height: 28px; padding: 0 12px; border: 1px solid rgb(51 185 238 / 0.6); border-radius: 14px; background: var(--accent-sky-soft); cursor: pointer; font: 600 12px var(--font-text); color: var(--accent-sky-deep); }
  .close { margin-left: auto; display: inline-flex; align-items: center; gap: 8px; height: 28px; padding: 0 8px 0 12px; border: 1px solid var(--line-default); border-radius: 14px; background: var(--bg-surface); cursor: pointer; font: 700 12px var(--font-text); color: var(--ink-primary); }
  kbd { padding: 2px 5px; border-radius: 5px; background: var(--accent-sky-soft); font: 700 12px/1 var(--font-text); color: var(--accent-sky-deep); }
  .body { flex: 1; min-height: 0; overflow: hidden; padding-top: 12px; }
  h2 { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; margin: 0 0 8px; font: 500 19px/1.2 var(--font-title); }
  h2 span { font: 500 12px var(--font-text); color: var(--ink-secondary); }
  h2.label { justify-content: flex-start; font: 600 13px var(--font-text); color: var(--ink-secondary); }
  .rows :global(.row) { min-height: 32px; font-size: 15px; }
  .rows :global(.row .mark) { width: 26px; height: 26px; }
  .nothing { margin: 6px 2px; font: 500 14px var(--font-text); color: var(--ink-secondary); }
  .more { margin-top: 4px; padding: 0; border: none; background: none; cursor: pointer; font: 600 12px var(--font-text); color: var(--accent-sky-deep); }
  .ticks { display: flex; flex-wrap: wrap; gap: 6px; }
  .tick { display: inline-flex; align-items: center; gap: 8px; height: 30px; padding: 0 12px 0 10px; border: 1px solid var(--line-default); border-radius: 15px; background: var(--bg-surface); cursor: pointer; font: 600 13px var(--font-text); color: var(--ink-primary); }
  .tick i { width: 8px; height: 8px; transform: rotate(45deg); border: 1.5px solid var(--ink-primary); border-radius: 1.5px; }
  .tick.done { color: var(--ink-secondary); }
  .tick.done i { background: var(--accent-sky); border-color: var(--accent-sky); }
  footer { display: flex; justify-content: flex-end; align-items: center; gap: 8px; font: 600 12px var(--font-text); color: var(--ink-secondary); }
  footer button { width: 26px; height: 26px; border: 1px solid var(--line-default); border-radius: 13px; background: var(--bg-surface); cursor: pointer; }
  @keyframes rise { from { opacity: 0; transform: translateY(8px); } }
</style>
