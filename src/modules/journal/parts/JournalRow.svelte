<script lang="ts">
  // A row on a journal page (Day, Month, Future, Someday): the Row plus everything you can do with it.
  // Hover only lights it; a click picks it, and its buttons appear on their own row under the text
  // (report 26 Nov: buttons on hover were cluttered and finicky). A picked line can be dragged.
  // Right-click: the same in words. Keys on a focused row: ↑ ↓ go · Alt+↑ ↓ move it · Alt+→ ← put under
  // the line above / bring out · Space done · E or Enter edit · T priority · M move · # tag · Esc let go.
  import type { EntryAt } from '../../../core/format/doc';
  import type { Entry } from '../../../core/model';
  import type { PageContext } from '../../../core/modules';
  import { kindOf, monthPlace, type Place } from '../../../core/places';
  import { pointAt, selectItem, selectedItem, type Pointed } from '../../../ui/contextItems';
  import Icon from '../../../ui/Icon.svelte';
  import { shortDate } from '../../../core/rules/time';
  import ActionButton from '../../../kit/ActionButton.svelte';
  import { focusedLabel, focusedUnder } from './focused';
  import MovePicker from './MovePicker.svelte';
  import Row from './Row.svelte';
  import RowEdit from './RowEdit.svelte';
  import TagPicker from './TagPicker.svelte';
  import WhenPicker from '../../../kit/WhenPicker.svelte';
  import Popover from '../../../kit/Popover.svelte';
  import MarkIcon from '../../../ui/Mark.svelte';
  import { showTime } from '../../../core/rules/showtime.svelte';
  import { selection } from './selected.svelte';
  import { isPicked } from '../../../core/format/onMonth';
  import { lineDo, lineFacts } from './lineFacts';
  import { putRow } from './rows';
  import { rowAsk } from './rowAsk.svelte';

  let {
    entry,
    date,
    ctx,
    rank,
    inTop3 = false,
    slots = [],
    editing,
    onedit,
    planLink = false,
  }: {
    entry: Entry;
    /** The page the line is on: a day, "month:2026-11", "future" or "someday". */
    date: Place;
    ctx: PageContext;
    rank?: number;
    inTop3?: boolean;
    /** The tasks holding a Top 3 slot (for "Top 3 is full"). */
    slots?: EntryAt[];
    editing: boolean;
    onedit: (on: boolean) => void;
    /** Someday: a visible "plan it" link that opens the move picker. */
    planLink?: boolean;
  } = $props();

  let pop = $state<null | 'move' | 'tag' | 'top3' | 'when' | 'kind'>(null);

  const at = $derived({ date, id: entry.id });
  const focused = $derived(entry.mark === 'task' ? focusedLabel(focusedUnder(ctx.day(date) ?? ctx.page(date), entry.id)) : '');
  // What can be done to it here: the same facts the Journal's line actions read (lineFacts.ts, actions.ts).
  const can = $derived(lineFacts(date, entry, inTop3));
  const { openTask, canMove, wasMoved, letGoHere, canCancel, canTag, canTop3, canDone, canNest } = $derived(can);
  const unmove = () => lineDo.unmove(ctx, at);
  const cancel = () => lineDo.cancel(ctx, at, entry);
  const toTop3 = () => lineDo.priority(ctx, at, inTop3);
  const selected = $derived(!!entry.id && selection.id === entry.id);

  /** This copy of the line on screen: a token the right-click menu and Ctrl+K pass back, so Move to…, Tag… and Edit open here. */
  const me = {};
  // G3: the row's facts for the line actions (by page and id), while it's on screen.
  $effect(() => {
    if (!entry.id || entry.mark === 'focus') return;
    return putRow({ date, id: entry.id }, { entry, inTop3 });
  });
  // A line action that opens something here (Move to…, Tag…, Edit) asks through the row's ask store.
  $effect(() => {
    if (!entry.id) return;
    const what = rowAsk.for({ date, id: entry.id }, me);
    if (!what) return;
    rowAsk.done();
    if (what === 'edit') onedit(true);
    else pop = what;
  });
  // While it's selected, Ctrl+K can act on it (it copies the selected item when it opens).
  $effect(() => {
    if (!selected || !entry.id) return; // a timer's line is never picked (onclick)
    const picked: Pointed = { kind: 'line', item: { date, id: entry.id, row: me } };
    selectItem(picked);
    return () => {
      if (selectedItem() === picked) selectItem(null);
    };
  });
  /** Tasks and events can have a day and a time (R-visible: the When button, report 28 Nov 00.37). */
  // Someday has no time and no kinds: an idea is planned with Plan it… (R9 §10).
  const canWhen = $derived(kindOf(date) !== 'someday' && ((entry.mark === 'task' && (entry.state === 'open' || entry.state === 'done')) || entry.mark === 'event'));
  const isDay = $derived(kindOf(date) === 'day');
  /** "On the month" (R9 §8): any line of a day can go on the month's timeline. */
  const monthOf = $derived(isDay ? monthPlace(date.slice(0, 7)) : '');
  $effect(() => { if (monthOf) void ctx.ensurePage(monthOf); });
  const onMonth = $derived(!!monthOf && isPicked(ctx.page(monthOf), date, entry.id));
  /** Someday: since when it has waited ("since 21 Nov"), or how long once it's 3 months or more. */
  const since = $derived.by(() => {
    if (kindOf(date) !== 'someday' || entry.state !== 'open' || !entry.from || !/^\d{4}-\d{2}-\d{2}$/.test(entry.from)) return null;
    const [y, m] = ctx.today.split('-').map(Number);
    const [fy, fm, fd] = entry.from.split('-').map(Number);
    const months = (y - fy) * 12 + (m - fm) - (Number(ctx.today.slice(8)) < fd ? 1 : 0);
    return months >= 3 ? { text: `waiting ${months} months`, long: true } : { text: `since ${shortDate(entry.from)}`, long: false };
  });
  const toMonth = () => void ctx.run('month.pick', { date, id: entry.id, on: !onMonth });
  const whenLabel = $derived(entry.time ? (entry.endTime ? `${showTime(entry.time)}–${showTime(entry.endTime)}` : showTime(entry.time)) : 'When');
  /** -1 = the usual reminder (events), 0 = none. */
  const remindNow = $derived(entry.remind ?? (entry.mark === 'event' ? -1 : 0));
  /** "Not a priority" in the rank menu. */
  const notRanked = 0;
  const KIND_NAMES = { task: 'Task', event: 'Event', note: 'Note', mood: 'Mood', focus: 'Focus' } as const;
  async function pickWhen(when: { day?: string; time: string; end: string; remind: number }) {
    pop = null;
    if (when.time !== (entry.time ?? '') || when.end !== (entry.endTime ?? '') || when.remind !== remindNow) {
      await ctx.run('entry.setWhen', { ...at, time: when.time, endTime: when.end || undefined, remind: when.remind < 0 ? undefined : when.remind });
    }
    if (when.day && when.day !== date && canMove) await ctx.run('entry.move', { ...at, to: when.day });
  }
  const shift = (by: -1 | 1) => lineDo.shift(ctx, at, by);
  const nest = (by: -1 | 1) => lineDo.nest(ctx, at, by);

  /** Right-click on the line: it tells the menu what it is; the menu lists the Journal's line actions (actions.ts). A Focus line points at nothing. */
  function oncontextmenu() {
    if (entry.mark === 'focus' || !entry.id) return;
    pointAt({ kind: 'line', item: { date, id: entry.id, row: me } });
  }

  function step(from: HTMLElement, by: number) {
    const rows = [...(from.closest('[data-rows]')?.querySelectorAll<HTMLElement>('[data-row]') ?? [])];
    rows[rows.indexOf(from) + by]?.focus();
  }

  /** A click picks the line (or lets go of it); clicks on its own buttons only do their job. */
  function onclick(event: MouseEvent) {
    if (dragged || entry.mark === 'focus' || !entry.id) return;
    if ((event.target as Element).closest('button, input, textarea, a')) return;
    selection.pick(selected ? null : entry.id);
  }

  // Drag a picked line by pressing on it (or its grip) and moving: a line shows where it lands.
  let dragging = $state(false);
  let dragged = false;
  function onpointerdown(event: PointerEvent) {
    if (!selected || event.button !== 0 || editing) return;
    const grip = (event.target as Element).closest('.grip');
    if (!grip && (event.target as Element).closest('button, input, textarea, a')) return;
    const self = event.currentTarget as HTMLElement;
    const list = self.closest('[data-rows]');
    const x0 = event.clientX, y0 = event.clientY;
    let drop: { el: HTMLElement; after: boolean } | null = null;
    dragged = false;
    const clear = () => drop?.el.removeAttribute('data-drop');
    // Near the top or bottom edge of the list, it scrolls so far-away lines can be reached.
    let scroller = list?.parentElement ?? null;
    while (scroller && !/(auto|scroll)/.test(getComputedStyle(scroller).overflowY)) scroller = scroller.parentElement;
    let tick = 0;
    const move = (e: PointerEvent) => {
      if (!dragging && Math.hypot(e.clientX - x0, e.clientY - y0) < 6) return;
      dragging = dragged = true;
      cancelAnimationFrame(tick);
      if (scroller) {
        const box = scroller.getBoundingClientRect();
        const by = e.clientY < box.top + 40 ? -8 : e.clientY > box.bottom - 40 ? 8 : 0;
        if (by) tick = requestAnimationFrame(function roll() { scroller!.scrollTop += by; tick = requestAnimationFrame(roll); });
      }
      const el = (document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-row]') ?? null) as HTMLElement | null;
      clear();
      drop = null;
      if (!el || el === self || !list?.contains(el) || !el.dataset.id) return;
      const box = el.getBoundingClientRect();
      drop = { el, after: e.clientY > box.top + box.height / 2 };
      el.setAttribute('data-drop', drop.after ? 'after' : 'before');
    };
    const up = () => {
      cancelAnimationFrame(tick);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      clear();
      if (dragging && drop) void ctx.run('entry.place', { ...at, target: drop.el.dataset.id!, after: drop.after });
      dragging = false;
      setTimeout(() => (dragged = false));
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  }

  function onkeydown(event: KeyboardEvent) {
    if (editing || event.target !== event.currentTarget) return;
    const row = event.currentTarget as HTMLElement;
    const key = event.key.toLowerCase();
    if (event.altKey && (key === 'arrowdown' || key === 'arrowup')) {
      shift(key === 'arrowdown' ? 1 : -1);
      requestAnimationFrame(() => (document.querySelector(`[data-row][data-id="${entry.id}"]`) as HTMLElement | null)?.focus());
    } else if (event.altKey && (key === 'arrowright' || key === 'arrowleft')) {
      if (canNest) nest(key === 'arrowright' ? 1 : -1);
    } else if (key === 'escape' && selected) {
      selection.pick(null);
      event.stopPropagation();
    } else if (key === 'arrowdown' || key === 'arrowup') step(row, key === 'arrowdown' ? 1 : -1);
    else if (key === ' ') lineDo.done(ctx, at);
    else if (key === 'e' || key === 'enter') onedit(true);
    else if (key === 't' && canTop3) toTop3();
    else if (key === 'm' && (canMove || wasMoved)) pop = 'move';
    else if (key === '#' && canTag) pop = 'tag';
    else return;
    event.preventDefault();
  }
</script>

{#if editing}
  <RowEdit
    {entry}
    {date}
    today={ctx.today}
    onsave={(text) => { onedit(false); void ctx.run('entry.edit', { ...at, text }); }}
    onarchive={() => { onedit(false); lineDo.archive(ctx, at); }}
    oncancel={() => onedit(false)}
  />
{:else}
  <!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions, a11y_click_events_have_key_events -->
  <div class="wrap" class:holding={pop} class:selected class:dragging class:nested={entry.indent > 0 && entry.mark !== 'focus'} style:--depth={entry.mark === 'focus' ? 0 : entry.indent / 2}
    data-row data-id={entry.id} tabindex="0" {onkeydown} {onclick} {onpointerdown} ondblclick={() => entry.mark !== 'focus' && onedit(true)} {oncontextmenu} role="listitem">
    <Row {entry} {rank} {focused} today={ctx.today} ontoggle={() => lineDo.done(ctx, at)} ontag={canTag ? () => (pop = 'tag') : undefined}>
      {#snippet actions()}
        {#if onMonth}<span class="onmonth label-s">On the month</span>{/if}
        {#if since}<span class="since label-s" class:long={since.long}>{since.text}</span>{/if}
        {#if planLink && openTask}<button class="plan label-s" tabindex="-1" onclick={(e) => { e.stopPropagation(); pop = 'move'; }}>Plan it…</button>{/if}
      {/snippet}
    </Row>
    {#if selected && entry.mark !== 'focus'}
      <!-- Rule R-clear (option D, 30 Nov): the icon alone when it can't be misread, icon + word when it could mean several things. -->
      <div class="bar">
        <span class="grip" title="Drag to move it (or Alt+↑ ↓)" aria-hidden="true"><Icon name="dots-six-vertical" size={16} weight="bold" /></span>
        {#if canDone}
          <ActionButton icon={entry.state === 'done' ? 'arrow-counter-clockwise' : 'check'} on={entry.state === 'done'} title="{entry.state === 'done' ? 'Not done' : 'Done'} (Space)" onclick={() => lineDo.done(ctx, at)} />
          <span class="sep"></span>
        {/if}
        {#if canTop3}
          <ActionButton word="Priority" caret on={inTop3 || pop === 'top3'} title="Its rank among the priorities (T)" onclick={() => (pop = 'top3')}>
            {#snippet glyph()}{#if inTop3 && rank}<span class="rk">{rank}</span>{:else}<Icon name="number-circle-one" size={16} weight="bold" />{/if}{/snippet}
          </ActionButton>
        {/if}
        {#if canWhen}<ActionButton icon="calendar-dots" word={whenLabel} on={pop === 'when' || !!entry.time} title="The day and time" onclick={() => (pop = 'when')} />{/if}
        {#if wasMoved}
          <ActionButton icon="arrow-counter-clockwise" word="Bring back" title="Take the move back: it opens here again" onclick={unmove} />
          <ActionButton icon="arrow-right" word="Change date…" on={pop === 'move'} title="Another day or month instead (M)" onclick={() => (pop = 'move')} />
        {/if}
        {#if canMove}<ActionButton icon="arrow-right" word={kindOf(date) === 'someday' ? 'Plan it' : 'Move to…'} on={pop === 'move'} title="{kindOf(date) === 'someday' ? 'Plan it' : 'Move to another day'} (M)" onclick={() => (pop = 'move')} />{/if}
        {#if isDay}<ActionButton icon="calendar-blank" word="Month" on={onMonth} title={onMonth ? "On the month: take it off the month's timeline" : "Put it on the month's timeline"} onclick={toMonth} />{/if}
        <span class="break"></span>
        <span class="lead"></span>
        {#if kindOf(date) !== 'someday'}
          <ActionButton word={KIND_NAMES[entry.mark]} caret on={pop === 'kind'} title="What the line is" onclick={() => (pop = 'kind')}>
            {#snippet glyph()}<MarkIcon mark={entry.mark} size={14} />{/snippet}
          </ActionButton>
          <span class="sep"></span>
        {/if}
        {#if canTag}<ActionButton icon="hash" on={pop === 'tag'} title="Tag (#)" onclick={() => (pop = 'tag')} />{/if}
        <ActionButton icon="pencil-simple" title="Edit (E)" onclick={() => onedit(true)} />
        <span class="sep"></span>
        <ActionButton icon="arrow-up" title="Move up (Alt+↑)" onclick={() => shift(-1)} />
        <ActionButton icon="arrow-down" title="Move down (Alt+↓)" onclick={() => shift(1)} />
        {#if canNest}
          {#if entry.indent === 0}<ActionButton icon="text-indent" word="Indent" title="Put under the line above (Alt+→)" onclick={() => nest(1)} />
          {:else}<ActionButton icon="text-outdent" word="Outdent" title="Bring it out (Alt+←)" onclick={() => nest(-1)} />{/if}
        {/if}
        {#if canCancel}
          <span class="sep"></span>
          {#if entry.state === 'cancelled'}<ActionButton icon="arrow-counter-clockwise" word="Bring back" title="Bring it back" onclick={cancel} />
          {:else if letGoHere}<ActionButton icon="x" word="Let go" title="Let it go (kept for a year under Let go)" onclick={cancel} />
          {:else}<ActionButton icon="x" title="Cancel" onclick={cancel} />{/if}
        {/if}
      </div>
    {/if}

    {#if pop === 'move'}
      <MovePicker from={date} today={ctx.today} laterToo={openTask || wasMoved} moved={openTask ? (entry.moved ?? 0) : 0}
        ondrop={() => { pop = null; void ctx.run('entry.cancel', at); }} onclose={() => (pop = null)}
        onpick={(to) => { pop = null; void ctx.run(wasMoved ? 'entry.redate' : 'entry.move', { ...at, to }); }} />
    {:else if pop === 'when'}
      <WhenPicker today={ctx.today} day={isDay ? date : undefined} dates={isDay} time={entry.time ?? ''} end={entry.endTime ?? ''} remind={remindNow} usual={entry.mark === 'event'} reminders
        onclose={() => (pop = null)} onpick={(when) => void pickWhen(when)} />
    {:else if pop === 'top3'}
      <Popover title="Priority" width={250} onclose={() => (pop = null)}>
        <div class="ranks">
          {#each [1, 2, 3, 4, 5] as n (n)}
            <button class="rank-key" class:current={inTop3 && rank === n} onclick={() => { pop = null; void ctx.run('top3.rank', { ...at, rank: n }); }}>{n}</button>
          {/each}
        </div>
        <button class="option" disabled={!inTop3} onclick={() => { pop = null; void ctx.run('top3.rank', { ...at, rank: notRanked }); }}>Not a priority</button>
      </Popover>
    {:else if pop === 'kind'}
      <Popover title="Kind of line" width={180} onclose={() => (pop = null)}>
        {#each ['task', 'event', 'note', 'mood'] as const as k (k)}
          <button class="option" class:current={entry.mark === k} onclick={() => { pop = null; if (k !== entry.mark) lineDo.setMark(ctx, at, k); }}>
            <span class="glyph"><MarkIcon mark={k} /></span>{KIND_NAMES[k]}
          </button>
        {/each}
      </Popover>
    {:else if pop === 'tag'}
      <TagPicker tags={ctx.tags} current={entry.tag} onclose={() => (pop = null)}
        onpick={(tag) => { pop = null; void ctx.run('entry.setTag', { ...at, tag }); }} />
    {/if}
  </div>
{/if}

<style>
  /* min-width: a long line shortens its words, never the buttons. Notes and moods under a line sit indented. */
  .wrap { position: relative; min-width: 0; margin-left: calc(var(--depth, 0) * 30px); border-radius: var(--radius-row); outline: none; transition: background var(--motion-fast); }
  .nested::before { content: ''; position: absolute; left: -16px; top: 6px; bottom: 6px; width: 2px; border-radius: 1px; background: var(--line-default); }
  .wrap:hover:not(.selected) { box-shadow: inset 0 0 0 1px var(--line-default); }
  .wrap:focus-visible { box-shadow: var(--focus-ring); }
  /* Picked: a sky edge, and its buttons on a row of their own under the text. */
  .selected { background: var(--accent-sky-soft); box-shadow: inset 3px 0 0 var(--accent-sky); }
  .selected :global(.row) { background: none !important; }
  .selected:focus-visible { box-shadow: inset 3px 0 0 var(--accent-sky), var(--focus-ring); }
  .bar { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 2px; padding: 0 var(--space-2) 8px 4px; }
  /* Row 1: what you do to the line; row 2: what it is and where it sits. Thin lines split the groups. */
  .break { flex-basis: 100%; height: 0; }
  .lead { width: 24px; flex: none; }
  .sep { flex: none; width: 1px; height: 18px; margin: 0 6px; background: var(--line-default); }
  .rk { position: relative; z-index: 0; width: 18px; height: 18px; display: grid; place-items: center; font: 700 12px/1 var(--font-text); color: var(--ink-on-fill); font-variant-numeric: tabular-nums; }
  .rk::before { content: ''; position: absolute; inset: 2px; z-index: -1; transform: rotate(45deg); border-radius: 2.5px; background: var(--accent-sky); }
  .grip { display: grid; place-items: center; width: 24px; height: 32px; color: var(--ink-placeholder); cursor: grab; touch-action: none; }
  .grip:hover { color: var(--accent-sky-deep); }
  .selected { cursor: grab; }
  .dragging { opacity: 0.55; cursor: grabbing; }
  /* Where a dragged line will land. */
  .wrap:global([data-drop])::after { content: ''; position: absolute; left: 0; right: 0; height: 3px; border-radius: 2px; background: var(--accent-sky); pointer-events: none; }
  .wrap:global([data-drop='before'])::after { top: -3px; }
  .wrap:global([data-drop='after'])::after { bottom: -3px; }
  /* Found by Search: a sky outline that fades after a moment. */
  .wrap:global(.found) { box-shadow: 0 0 0 2px var(--accent-sky); background: var(--accent-sky-soft); transition: box-shadow 0.6s, background 0.6s; }
  .onmonth { flex: none; display: inline-flex; align-items: center; gap: 5px; color: var(--accent-sky-deep); white-space: nowrap; }
  .onmonth::before { content: ''; width: 7px; height: 7px; transform: rotate(45deg); border-radius: 1px; background: var(--accent-sky); }
  .option { display: flex; align-items: center; gap: 8px; width: 100%; height: 32px; padding: 0 8px; border: none; border-radius: var(--radius-button); background: none; cursor: pointer; font: 600 13px var(--font-text); color: var(--ink-primary); text-align: left; }
  .option:hover { background: var(--accent-sky-soft); }
  .option.current { color: var(--accent-sky-deep); }
  .ranks { display: flex; gap: 6px; margin-bottom: 6px; }
  .rank-key { position: relative; width: 36px; height: 36px; border: none; background: none; cursor: pointer; font: 700 14px var(--font-text); color: var(--ink-primary); z-index: 0; }
  .rank-key::before { content: ''; position: absolute; inset: 6px; transform: rotate(45deg); border: 1.5px solid var(--accent-sky); border-radius: 3px; background: var(--bg-surface); z-index: -1; }
  .rank-key:hover::before { background: var(--accent-sky-soft); }
  .rank-key.current { color: var(--ink-on-fill); }
  .rank-key.current::before { background: var(--accent-sky); }
  .option:disabled { color: var(--ink-placeholder); cursor: default; background: none; }
  .option .glyph { display: grid; place-items: center; width: 16px; }
  .plan { flex: none; height: 32px; padding: 0 10px; border: 1px solid var(--line-default); border-radius: var(--radius-chip); background: var(--bg-surface); cursor: pointer; color: var(--accent-sky-deep); font-weight: 700; white-space: nowrap; }
  .plan:hover { border-color: var(--accent-sky); }
  .since { flex: none; color: var(--ink-secondary); white-space: nowrap; }
  .since.long { color: var(--accent-sky-deep); }
</style>
