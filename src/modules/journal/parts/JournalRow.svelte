<script lang="ts">
  // A row on a journal page (Day, Month, Future, Someday): the Row plus everything you can do with it.
  // Hover only lights it; a click picks it, and its buttons appear on their own row under the text
  // (report 26 Nov: buttons on hover were cluttered and finicky). A picked line can be dragged.
  // Right-click: the same in words. Keys on a focused row: ↑ ↓ go · Alt+↑ ↓ move it · Alt+→ ← put under
  // the line above / bring out · Space done · E or Enter edit · T priority · M move · # tag · Esc let go.
  import type { EntryAt } from '../../../core/format/doc';
  import type { Entry } from '../../../core/model';
  import type { PageContext } from '../../../core/modules';
  import { hasTop3, kindOf, monthPlace, type Place } from '../../../core/places';
  import { offerMenu, type ContextItem, type Offered } from '../../../ui/contextItems';
  import Icon from '../../../ui/Icon.svelte';
  import { shortDate } from '../../../core/rules/time';
  import ActionDiamond from './ActionDiamond.svelte';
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
  const openTask = $derived(entry.mark === 'task' && entry.state === 'open');
  const canMove = $derived(openTask || ((entry.mark === 'event' || entry.mark === 'note') && kindOf(date) !== 'someday'));
  /** A task already moved or scheduled from here: it can come back, or go somewhere else instead. */
  const wasMoved = $derived(entry.mark === 'task' && (entry.state === 'moved' || entry.state === 'scheduled') && !!entry.link);
  const unmove = () => void ctx.run('entry.unmove', at);
  const top3Here = $derived(hasTop3(date));
  /** On Someday, cancelling an idea is "Let go" (R9 §10): it stays in the file with the day. */
  const letGoHere = $derived(kindOf(date) === 'someday' && entry.state === 'open');
  const cancel = () => void (letGoHere ? ctx.run('someday.letGo', { id: entry.id }) : entry.state === 'cancelled' && kindOf(date) === 'someday' ? ctx.run('someday.bringBack', { id: entry.id }) : ctx.run('entry.cancel', at));
  const canCancel = $derived(entry.mark === 'task' && (entry.state === 'open' || entry.state === 'cancelled'));

  function toTop3() {
    void ctx.run(inTop3 ? 'top3.remove' : 'top3.add', at);
  }

  const canTag = $derived(entry.mark !== 'mood' && entry.mark !== 'focus');
  const canTop3 = $derived(top3Here && (openTask || inTop3));
  const canDone = $derived((entry.mark === 'task' || entry.mark === 'event') && (entry.state === 'open' || entry.state === 'done'));
  const canNest = $derived(entry.mark === 'note' || entry.mark === 'mood');
  const selected = $derived(!!entry.id && selection.id === entry.id);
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
  const shift = (by: -1 | 1) => void ctx.run('entry.shift', { ...at, by });
  const nest = (by: -1 | 1) => void ctx.run('entry.nest', { ...at, by });

  /** Right-click on the line: what you can do with it, in words, before the usual menu. */
  function oncontextmenu() {
    if (entry.mark === 'focus') return;
    const KINDS = [['task', 'Task'], ['event', 'Event'], ['note', 'Note'], ['mood', 'Mood']] as const;
    const items: Array<Offered | false> = [
      canDone && { icon: entry.state === 'done' ? 'arrow-counter-clockwise' : 'check', label: entry.state === 'done' ? 'Not done' : 'Done', keys: 'Space', run: () => void ctx.run('entry.done', at) },
      canTop3 && { icon: 'number-circle-one', label: inTop3 ? 'Not a priority' : 'Make it a priority', keys: 'T', run: toTop3 },
      canMove && { icon: 'arrow-right', label: kindOf(date) === 'someday' ? 'Plan it…' : 'Move to…', keys: 'M', run: () => (pop = 'move') },
      wasMoved && { icon: 'arrow-counter-clockwise', label: 'Bring it back here', run: unmove },
      wasMoved && { icon: 'arrow-right', label: 'Move somewhere else…', keys: 'M', run: () => (pop = 'move') },
      canTag && { icon: 'hash', label: 'Tag…', keys: '#', run: () => (pop = 'tag') },
      { icon: 'pencil-simple', label: 'Edit', keys: 'E', run: () => onedit(true) },
      'line',
      { icon: 'arrow-up', label: 'Move up', keys: 'Alt+↑', run: () => shift(-1) },
      { icon: 'arrow-down', label: 'Move down', keys: 'Alt+↓', run: () => shift(1) },
      canNest && entry.indent === 0 && { icon: 'text-indent', label: 'Put under the line above', keys: 'Alt+→', run: () => nest(1) },
      canNest && entry.indent > 0 && { icon: 'text-outdent', label: 'Bring it out', keys: 'Alt+←', run: () => nest(-1) },
      'line',
      // Change what the line is (report 26 Nov).
      ...KINDS.filter(([k]) => k !== entry.mark).map(([k, name]): ContextItem => ({ icon: 'swap', label: `Make it ${k === 'event' ? 'an' : 'a'} ${name.toLowerCase()}`, run: () => void ctx.run('entry.setMark', { ...at, mark: k }) })),
      'line',
      canCancel && { icon: 'x', label: entry.state === 'cancelled' ? 'Bring back' : letGoHere ? 'Let go' : 'Cancel', run: cancel },
      { icon: 'archive', label: 'Archive', run: () => void ctx.run('entry.archive', at) },
    ];
    offerMenu(items.filter((i): i is Offered => !!i));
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
    else if (key === ' ') void ctx.run('entry.done', at);
    else if (key === 'e' || key === 'enter') onedit(true);
    else if (key === 't' && top3Here && (openTask || inTop3)) toTop3();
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
    onarchive={() => { onedit(false); void ctx.run('entry.archive', at); }}
    oncancel={() => onedit(false)}
  />
{:else}
  <!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions, a11y_click_events_have_key_events -->
  <div class="wrap" class:holding={pop} class:selected class:dragging class:nested={entry.indent > 0 && entry.mark !== 'focus'} style:--depth={entry.mark === 'focus' ? 0 : entry.indent / 2}
    data-row data-id={entry.id} tabindex="0" {onkeydown} {onclick} {onpointerdown} ondblclick={() => entry.mark !== 'focus' && onedit(true)} {oncontextmenu} role="listitem">
    <Row {entry} {rank} {focused} today={ctx.today} ontoggle={() => ctx.run('entry.done', at)} ontag={canTag ? () => (pop = 'tag') : undefined}>
      {#snippet actions()}
        {#if onMonth}<span class="onmonth label-s">On the month</span>{/if}
        {#if since}<span class="since label-s" class:long={since.long}>{since.text}</span>{/if}
        {#if planLink && openTask}<button class="plan label-s" tabindex="-1" onclick={(e) => { e.stopPropagation(); pop = 'move'; }}>Plan it…</button>{/if}
      {/snippet}
    </Row>
    {#if selected && entry.mark !== 'focus'}
      <div class="bar">
        <span class="grip" title="Drag to move it (or Alt+↑ ↓)" aria-hidden="true"><Icon name="dots-six-vertical" size={16} weight="bold" /></span>
        {#if canDone}
          <button class="word label-s" class:on={entry.state === 'done'} tabindex="-1" title="{entry.state === 'done' ? 'Not done' : 'Done'} (Space)" onclick={() => void ctx.run('entry.done', at)}><Icon name={entry.state === 'done' ? 'arrow-counter-clockwise' : 'check'} size={13} weight="bold" />{entry.state === 'done' ? 'Not done' : 'Done'}</button>
        {/if}
        {#if canTop3}
          <button class="word label-s" class:on={inTop3 || pop === 'top3'} tabindex="-1" title="Its rank among the priorities (T)" onclick={() => (pop = 'top3')}><Icon name="number-circle-one" size={13} weight="bold" />{inTop3 && rank ? `Priority ${rank}` : 'Priority'}<Icon name="caret-down" size={10} weight="bold" /></button>
        {/if}
        {#if wasMoved}
          <button class="word label-s" tabindex="-1" title="Take the move back: it opens here again" onclick={unmove}><Icon name="arrow-counter-clockwise" size={13} weight="bold" />Bring back</button>
          <button class="word label-s" class:on={pop === 'move'} tabindex="-1" title="Another day or month instead (M)" onclick={() => (pop = 'move')}><Icon name="arrow-right" size={13} weight="bold" />Change date…</button>
        {/if}
        {#if canWhen}<button class="word label-s" class:on={pop === 'when' || !!entry.time} tabindex="-1" title="The day and time" onclick={() => (pop = 'when')}><Icon name="calendar-dots" size={13} weight="bold" />{whenLabel}</button>{/if}
        {#if kindOf(date) !== 'someday'}<button class="word label-s" class:on={pop === 'kind'} tabindex="-1" title="What the line is" onclick={() => (pop = 'kind')}><span class="glyph"><MarkIcon mark={entry.mark} size={11} /></span>{KIND_NAMES[entry.mark]}<Icon name="caret-down" size={10} weight="bold" /></button>{/if}
        {#if canMove}<button class="word label-s" class:on={pop === 'move'} tabindex="-1" title="{kindOf(date) === 'someday' ? 'Plan it' : 'Move to another day'} (M)" onclick={() => (pop = 'move')}><Icon name="arrow-right" size={13} weight="bold" />{kindOf(date) === 'someday' ? 'Plan it' : 'Move to…'}</button>{/if}
        {#if isDay}<button class="word label-s" class:on={onMonth} aria-pressed={onMonth} tabindex="-1" title={onMonth ? "Take it off the month's timeline" : "Put it on the month's timeline"} onclick={toMonth}><Icon name="calendar-blank" size={13} weight="bold" />{onMonth ? 'On the month' : 'To the month'}</button>{/if}
        <span class="break"></span>
        <ActionDiamond icon="arrow-up" title="Move up (Alt+↑)" label="Up" onclick={() => shift(-1)} />
        <ActionDiamond icon="arrow-down" title="Move down (Alt+↓)" label="Down" onclick={() => shift(1)} />
        {#if canNest}
          {#if entry.indent === 0}<ActionDiamond icon="text-indent" title="Put under the line above (Alt+→)" label="Indent" onclick={() => nest(1)} />
          {:else}<ActionDiamond icon="text-outdent" title="Bring it out (Alt+←)" label="Outdent" onclick={() => nest(-1)} />{/if}
        {/if}
        {#if canTag}<ActionDiamond icon="hash" title="Tag (#)" label="Tag" active={pop === 'tag'} onclick={() => (pop = 'tag')} />{/if}
        {#if canCancel}<ActionDiamond icon="x" title={entry.state === 'cancelled' ? 'Bring back' : letGoHere ? 'Let it go (kept for a year under Let go)' : 'Cancel'} label={entry.state === 'cancelled' ? 'Back' : letGoHere ? 'Let go' : 'Cancel'} onclick={cancel} />{/if}
        <ActionDiamond icon="pencil-simple" title="Edit (E)" label="Edit" onclick={() => onedit(true)} />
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
          <button class="option" class:current={entry.mark === k} onclick={() => { pop = null; if (k !== entry.mark) void ctx.run('entry.setMark', { ...at, mark: k }); }}>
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
  .bar { display: flex; flex-wrap: wrap; align-items: center; gap: 2px; padding: 0 var(--space-2) 8px 6px; }
  /* Words first (what you do to the line), then the labelled diamonds (where it sits) on their own row. */
  .break { flex-basis: 100%; height: 4px; }
  .grip { display: grid; place-items: center; width: 28px; height: 28px; margin-right: 6px; color: var(--ink-secondary); cursor: grab; touch-action: none; }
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
  .word {
    display: inline-flex; align-items: center; gap: 4px; height: 26px; margin-right: 4px; padding: 0 9px;
    border: 1px solid var(--line-default); border-radius: var(--radius-button); background: var(--bg-surface);
    color: var(--ink-secondary); font-weight: 600; cursor: pointer; white-space: nowrap;
  }
  .word:hover, .word.on { border-color: var(--accent-sky); background: var(--accent-sky-soft); color: var(--accent-sky-deep); }
  .word .glyph { display: grid; place-items: center; width: 14px; }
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
  .plan { flex: none; height: 26px; padding: 0 10px; border: 1px solid var(--line-default); border-radius: var(--radius-chip); background: var(--bg-surface); cursor: pointer; color: var(--accent-sky-deep); font-weight: 700; white-space: nowrap; }
  .plan:hover { border-color: var(--accent-sky); }
  .since { flex: none; color: var(--ink-secondary); white-space: nowrap; }
  .since.long { color: var(--accent-sky-deep); }
</style>
