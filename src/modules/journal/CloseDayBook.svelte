<script lang="ts">
  // Close the day as one Book spread (1.2.0, R7, Figma page 4 "Close the day, rebuilt", decided 28 Nov).
  // Left: 1 Today (Done · Happened · Noted and felt), 2 Journal (the day file's "## On my mind", the same text as the Day page), 3 How it felt (mood and a = line).
  // Right: 4 Still open (where each one goes, as buttons), 5 Tomorrow (the add line, writing into
  // tomorrow, and tomorrow's lines as they will start, each with a Priority rank).
  // The big purple diamond (bottom right, the same place as on the Day page) closes the day; Later goes back.
  // Beside the book, "When you close" says what the button will do (CloseDaySide).
  import { onDestroy, untrack } from 'svelte';
  import type { RitualProps } from '../../core/modules';
  import { fileTime, longDate, shortDate } from '../../core/rules/time';
  import { showTime } from '../../core/rules/showtime.svelte';
  import Diamond from '../../ui/Diamond.svelte';
  import Icon from '../../ui/Icon.svelte';
  import MarkIcon from '../../ui/Mark.svelte';
  import Popover from '../../kit/Popover.svelte';
  import BookHead from './parts/BookHead.svelte';
  import MoodPicker from './parts/MoodPicker.svelte';
  import OpenLine from './parts/OpenLine.svelte';
  import { CHOICES, closeDayDraft, plural } from './closeDayDraft.svelte';
  import { closeSide } from './closeSide.svelte';
  import { isPicked } from '../../core/format/onMonth';
  import { monthPlace, weekPlace } from '../../core/places';
  import { getMeta } from '../../core/format/doc';
  import { closableWeek, weekName } from './rules/week';
  import type { Entry } from '../../core/model';

  let { ctx, date: given }: RitualProps = $props();
  const d = closeDayDraft(untrack(() => ctx), () => given ?? ctx.today);
  const s = d.state;
  $effect(() => d.load());
  $effect(() => {
    if (d.doc) { d.startRanks(); d.startJournal(); }
  });
  onDestroy(() => (closeSide.summary = null));

  const day = $derived(shortDate(d.date).replace(/ \w+$/, ''));
  // Sunday evening (until Wednesday): Close the day can go straight on to Close the week (1.4.0, synergy gap 5).
  const week = $derived(d.date === ctx.today ? closableWeek(ctx.today, ctx.now.getHours()) : null);
  $effect(() => { if (week) void ctx.ensurePage(weekPlace(week)); });
  const weekDue = $derived(!!week && !(() => { const doc = ctx.page(weekPlace(week)); return doc && getMeta(doc, 'closed'); })());
  let thenWeek = $state(true);
  async function finish() {
    const go = weekDue && thenWeek;
    await d.finish();
    if (go) ctx.openFull('month', ctx.today, 'weekClose');
  }
  const tomorrowName = $derived(longDate(d.tomorrow));
  const noted = $derived(d.noted.slice(0, 5));
  const timeOf = (e: { time?: string; endTime?: string }) => (e.time ? (e.endTime ? `${showTime(e.time)}–${showTime(e.endTime)}` : showTime(e.time)) : '');
  /** The rank menu open on a tomorrow line (its id). */
  let ranking = $state<string | null>(null);
  const RANKS = [1, 2, 3, 4, 5];
  /** "To the month" on each line of the day (R9 §8): the ones worth keeping on the month's timeline. */
  const monthAt = $derived(monthPlace(d.date.slice(0, 7)));
  $effect(() => void ctx.ensurePage(monthAt));
  const picked = $derived(ctx.page(monthAt));
</script>

{#snippet toMonth(entry: Entry)}
  {@const on = isPicked(picked, d.date, entry.id)}
  <button class="tomonth" class:on aria-pressed={on} title={on ? "Take it off the month's timeline" : "Put it on the month's timeline"}
    onclick={() => void ctx.run('month.pick', { date: d.date, id: entry.id, on: !on })}><Icon name="calendar-blank" size={12} weight="bold" />{on ? 'On the month' : 'To the month'}</button>
{/snippet}

<div class="book-page" class:late={d.late}>
  <div class="left">
    <BookHead tag={d.yesterday ? 'Close yesterday' : 'Close the day'} tone="ritual" title={longDate(d.date)}
      meta="{fileTime(ctx.now)} · about 2 minutes · nothing here is final" />

    <h3><b>1</b> {d.yesterday ? day : 'Today'} <span>what the day held</span></h3>
    <div class="scroll">
      <h4>Done · {d.done.length}</h4>
      {#each d.done.slice(0, 6) as entry (entry.id)}<p class="line"><span class="mk done"></span><span class="lt">{entry.text}</span>{@render toMonth(entry)}</p>
      {:else}<p class="none">Nothing ticked off. The page is still kept.</p>{/each}
      {#if d.done.length > 6}<p class="more">and {d.done.length - 6} more</p>{/if}
      {#if d.happened.length}
        <h4>Happened · {d.happened.length}</h4>
        {#each d.happened.slice(0, 4) as entry (entry.id)}<p class="line"><span class="mk"><MarkIcon mark="event" size={12} /></span>{#if entry.time}<span class="time">{timeOf(entry)}</span>{/if}<span class="lt">{entry.text}</span>{@render toMonth(entry)}</p>{/each}
      {/if}
      {#if noted.length}
        <h4>Noted and felt</h4>
        {#each noted as entry (entry.id)}<p class="line small" class:felt={entry.mark === 'mood'}><span class="mk"><MarkIcon mark={entry.mark} size={12} /></span><span class="lt">{entry.text}</span>{@render toMonth(entry)}</p>{/each}
        {#if d.noted.length > noted.length}<p class="more">and {d.noted.length - noted.length} more</p>{/if}
      {/if}
      {#if d.counts.moved || d.counts.cancelled.length}
        <p class="note">{[d.counts.moved ? `${d.counts.moved} moved on` : '', d.counts.cancelled.length ? `${d.counts.cancelled.length} cancelled (${d.counts.cancelled.map((e) => e.text).join(', ')})` : ''].filter(Boolean).join(' · ')}</p>
      {/if}
    </div>

    <h3><b>2</b> Journal <span>the same page as on the Day</span></h3>
    {#if s.journal !== null}<textarea bind:value={s.journal} placeholder="write as much as you like about {d.yesterday ? day : 'today'}…" rows="4"></textarea>{/if}
    <h3><b>3</b> How it felt</h3>
    <div class="mood"><MoodPicker value={s.mood} onpick={(m) => (s.mood = m)} /></div>
    <input class="felt-in" bind:value={s.moodLine} placeholder="in a few words (kept as a = line)" />
  </div>

  <div class="right">
    <div class="rbody">
    <h3 class="first"><b>4</b> Still open <span>where each one goes</span></h3>
    {#each d.open as entry (entry.id)}
      <div class="open">
        <p class="line" title={entry.text}><button class="mk task tick" class:ticked={d.choiceOf(entry.id!) === 'done'} aria-pressed={d.choiceOf(entry.id!) === 'done'} title={d.choiceOf(entry.id!) === 'done' ? 'Not done after all' : 'Done'}
          onclick={() => (s.choices[entry.id!] = d.choiceOf(entry.id!) === 'done' ? 'tomorrow' : 'done')}></button><span class="tw"><span class="t">{entry.text}</span>{#if entry.moved}<span class="moved" class:often={entry.moved >= 2}>moved {entry.moved}×{#if entry.moved >= 2 && d.choiceOf(entry.id!) === 'tomorrow'} · still worth it?{/if}</span>{/if}</span></p>
        <div class="seg" role="radiogroup" aria-label="Where {entry.text} goes">
          {#each CHOICES as option (option.key)}
            <button role="radio" aria-checked={d.choiceOf(entry.id!) === option.key} class:on={d.choiceOf(entry.id!) === option.key} onclick={() => (s.choices[entry.id!] = option.key)}>{option.name}</button>
          {/each}
        </div>
      </div>
    {:else}
      <p class="none">Nothing left open. Clean page.</p>
    {/each}

    <h3><b>5</b> Tomorrow <span>{tomorrowName} · {plural(d.tomorrowLines.length, 'line')}</span></h3>
    <OpenLine today={ctx.today} date={d.tomorrow} placeholder="write a line for tomorrow…"
      onsave={(mark, text, ignoreDate, day) => ctx.run('entry.add', { date: d.tomorrow, mark, text, ignoreDate, day })} />
    <div class="tomorrow">
      {#each d.tomorrowLines as { entry, fromToday } (entry.id)}
        {@const rank = entry.mark === 'task' ? d.rankOf(entry.id!) : 0}
        <div class="tl" class:prio={rank > 0}>
          {#if rank}<span class="rank">{rank}</span>{:else}<span class="mk"><MarkIcon mark={entry.mark} size={12} /></span>{/if}
          {#if entry.time}<span class="time">{timeOf(entry)}</span>{/if}
          <span class="txt">{entry.text}</span>
          {#if entry.tag && entry.tag !== 'me'}<span class="tag">#{entry.tag}</span>{/if}
          {#if fromToday}<span class="from">from today</span>{/if}
          {#if entry.mark === 'task'}
            <span class="pop">
              <button class="pbtn" class:on={rank > 0} onclick={() => (ranking = ranking === entry.id ? null : entry.id!)}>{rank ? `Priority ${rank}` : 'Priority'}<Icon name="caret-down" size={12} weight="bold" /></button>
              {#if ranking === entry.id}
                <Popover title="Priority" width={250} onclose={() => (ranking = null)}>
                  <div class="ranks">
                    {#each RANKS as n (n)}<button class="rank-key" class:current={rank === n} onclick={() => { d.setRank(entry, n); ranking = null; }}>{n}</button>{/each}
                  </div>
                  <button class="option" disabled={!rank} onclick={() => { d.setRank(entry, 0); ranking = null; }}>Not a priority</button>
                </Popover>
              {/if}
            </span>
          {/if}
        </div>
      {:else}
        <p class="none">Nothing for {tomorrowName} yet. Write the first line above.</p>
      {/each}
    </div>
    </div>

    {#if weekDue}
      <button class="then" class:on={thenWeek} aria-pressed={thenWeek} onclick={() => (thenWeek = !thenWeek)}><i></i>Then close {weekName(week!)}</button>
    {/if}
    <div class="keys">
      <span class="later"><Diamond size={70} keycap tone="glass" label="Later" below title="Later: back to the day, nothing is lost" onclick={() => ctx.close()}><Icon name="clock" size={20} weight="bold" /></Diamond></span>
      <span class="close"><Diamond size={124} keycap tone="purple" below label={d.yesterday ? 'Close yesterday' : 'Close the day'} onclick={finish}><Icon name="check" size={28} weight="bold" /></Diamond></span>
    </div>
  </div>
</div>

<style>
  .book-page { display: contents; --tone: var(--ritual-purple); --deep: var(--ritual-deep); }
  .late { --tone: var(--signal-red); --deep: var(--signal-red); }
  h3 { display: flex; align-items: baseline; gap: 8px; margin: 16px 0 6px; font: 700 14px var(--font-text); color: var(--deep); }
  h3.first { margin-top: 0; }
  h3 b { font-weight: 700; }
  h3 span { font: 500 12px var(--font-text); color: var(--ink-secondary); }
  h4 { margin: 8px 0 2px; font: 700 12px var(--font-text); color: var(--ink-secondary); }
  .scroll { min-height: 0; flex: 0 1 auto; overflow-y: auto; }
  .line { display: flex; align-items: center; gap: 12px; min-height: 28px; margin: 0; font: 500 16px var(--font-text); }
  .line .lt { flex: 1; min-width: 0; }
  .tomonth { flex: none; display: inline-flex; align-items: center; gap: 4px; height: 32px; padding: 0 8px; border: 1px solid var(--line-default); border-radius: var(--radius-chip); background: var(--bg-surface); cursor: pointer; font: 700 12px var(--font-text); color: var(--ink-secondary); white-space: nowrap; }
  .tomonth:hover, .tomonth.on { border-color: var(--accent-sky); background: var(--accent-sky-soft); color: var(--accent-sky-deep); }
  .line.small { min-height: 24px; font-size: 14px; color: var(--ink-secondary); }
  .line.felt { color: var(--ink-primary); }
  .mk { flex: none; width: 16px; display: grid; place-items: center; color: var(--ink-secondary); }
  .mk.done::before { content: ''; width: 9px; height: 9px; transform: rotate(45deg); background: var(--tone); border-radius: 1.5px; }
  .mk.task::before { content: ''; width: 9px; height: 9px; transform: rotate(45deg); border: 1.5px solid var(--ink-primary); border-radius: 1.5px; }
  .time { flex: none; padding: 2px 7px; border-radius: var(--radius-chip); background: var(--accent-sky-soft); color: var(--accent-sky-deep); font: 700 12px var(--font-text); white-space: nowrap; }
  .none, .more { margin: 4px 0; font: 500 14px var(--font-text); color: var(--ink-secondary); }
  .more { font-size: 12px; margin-left: 28px; }
  .note { margin: 8px 0 0; font: 500 12px/1.5 var(--font-text); color: var(--ink-secondary); }
  textarea { padding: 10px 14px; resize: none; border: 1px solid var(--line-default); border-radius: 12px; background: var(--bg-surface); font: 400 15px/1.5 var(--font-text); color: var(--ink-primary); user-select: text; }
  textarea:focus-visible { border-color: var(--tone); outline: none; }
  .mood { display: flex; align-items: center; gap: 16px; }
  .felt-in { height: 40px; margin-top: 8px; padding: 0 14px; border: 1px solid var(--line-default); border-radius: 12px; background: var(--bg-surface); font: 400 15px var(--font-text); color: var(--ink-primary); user-select: text; }
  .felt-in:focus-visible { border-color: var(--tone); outline: none; }
  .mood .note { margin: 0; }
  .mood :global(.moods) { flex: 1; max-width: 330px; }

  .open { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: 10px; min-height: 36px; }
  .open .line { min-width: 0; }
  .open .line .tw { min-width: 0; display: grid; }
  .open .line .t { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .moved { line-height: 1.2; font: 600 12px var(--font-text); color: var(--ink-secondary); }
  .moved.often { color: var(--signal-red); }
  .seg { display: flex; border: 1px solid var(--line-default); border-radius: 8px; overflow: hidden; }
  .seg button { height: 32px; padding: 0 9px; border: none; border-right: 1px solid var(--line-default); background: none; cursor: pointer; font: 600 12px var(--font-text); color: var(--ink-secondary); }
  .seg button:last-child { border-right: none; }
  .seg button:hover { background: var(--ritual-soft); }
  .seg button.on { background: var(--ritual-soft); color: var(--deep); }

  /* Still open and Tomorrow scroll together and stop above the two diamonds. */
  .rbody { flex: 1; min-height: 0; margin: 0 -10px 170px 0; padding-right: 10px; overflow-y: auto; }
  .tomorrow { display: grid; gap: 6px; margin-top: 8px; }
  .tl { position: relative; display: flex; align-items: center; gap: 10px; min-height: 38px; padding: 0 8px 0 10px; border-radius: 10px; background: var(--bg-surface); font: 500 15px var(--font-text); }
  .tl.prio { background: var(--ritual-soft); }
  .txt { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .rank { position: relative; flex: none; width: 18px; height: 18px; display: grid; place-items: center; font: 700 12px var(--font-text); color: var(--ink-on-fill); z-index: 0; }
  .rank::before { content: ''; position: absolute; inset: 2px; transform: rotate(45deg); background: var(--tone); border-radius: 2px; z-index: -1; }
  .tag, .from { flex: none; font: 600 12px var(--font-text); color: var(--ink-secondary); }
  .pop { position: relative; flex: none; }
  .pbtn { display: inline-flex; align-items: center; gap: 4px; height: 32px; padding: 0 8px; border: 1px solid var(--line-default); border-radius: 7px; background: none; cursor: pointer; font: 700 12px var(--font-text); color: var(--ink-secondary); white-space: nowrap; }
  .pbtn:hover, .pbtn.on { border-color: var(--tone); color: var(--deep); }
  .ranks { display: flex; gap: 6px; margin-bottom: 6px; }
  .rank-key { position: relative; width: 36px; height: 36px; border: none; background: none; cursor: pointer; font: 700 14px var(--font-text); color: var(--ink-primary); z-index: 0; }
  .rank-key::before { content: ''; position: absolute; inset: 6px; transform: rotate(45deg); border: 1.5px solid var(--ritual-purple); border-radius: 3px; background: var(--bg-surface); z-index: -1; }
  .rank-key:hover::before { background: var(--ritual-soft); }
  .rank-key.current { color: var(--ink-on-fill); }
  .rank-key.current::before { background: var(--ritual-purple); }
  .option { display: block; width: 100%; height: 32px; padding: 0 8px; border: none; border-radius: var(--radius-button); background: none; cursor: pointer; font: 600 13px var(--font-text); color: var(--ink-primary); text-align: left; }
  .option:hover:not(:disabled) { background: var(--ritual-soft); }
  .option:disabled { color: var(--ink-placeholder); cursor: default; }

  /* The two diamonds at the bottom right of the spread: the same place as Close the day on the Day page. */
  .keys { position: absolute; right: 30px; bottom: 44px; display: flex; align-items: flex-end; gap: 12px; }
  .later { margin-bottom: 6px; }
  .then { position: absolute; right: 250px; bottom: 60px; display: inline-flex; align-items: center; gap: 8px; height: 32px; padding: 0 12px 0 10px; border: 1px solid var(--line-default); border-radius: 16px; background: var(--bg-surface); cursor: pointer; font: 600 12px var(--font-text); color: var(--ink-secondary); }
  .then i { width: 12px; height: 12px; border: 1.5px solid var(--line-default); border-radius: 3px; }
  .then.on { border-color: var(--tone); color: var(--deep); }
  .then.on i { border-color: var(--tone); background: var(--tone); }
  /* The open line's sign ticks it (report 30 Nov 22.49), with a 32 px area. */
  .mk.tick { position: relative; padding: 0; border: 0; background: none; cursor: pointer; }
  .mk.tick::after { content: ''; position: absolute; inset: -8px; }
  .mk.tick.ticked::before { background: var(--tone); border-color: var(--tone); }
  .mk.tick:hover::before { border-color: var(--tone); }
</style>
