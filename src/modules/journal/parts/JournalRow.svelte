<script lang="ts">
  // A row on a journal page (Day, Month, Future, Someday): the Row plus
  // everything you can do with it. Hover (or keyboard focus) shows two
  // labelled buttons, "Done" and "Top 3", then the diamonds: › move / plan it ·
  // ✕ cancel · # tag · ✎ edit. Right-click: the same in words (bug report 21 Nov).
  // Keys on a focused row: ↑ ↓ move · Space done · E or Enter edit · T Top 3 · M move · # tag.
  import type { EntryAt } from '../../../core/format/doc';
  import type { Entry } from '../../../core/model';
  import type { PageContext } from '../../../core/modules';
  import { hasTop3, kindOf, type Place } from '../../../core/places';
  import { offerMenu, type ContextItem, type Offered } from '../../../ui/contextItems';
  import Icon from '../../../ui/Icon.svelte';
  import ActionDiamond from './ActionDiamond.svelte';
  import { focusedLabel, focusedUnder } from './focused';
  import MovePicker from './MovePicker.svelte';
  import Row from './Row.svelte';
  import RowEdit from './RowEdit.svelte';
  import TagPicker from './TagPicker.svelte';
  import Top3Full from './Top3Full.svelte';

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

  let pop = $state<null | 'move' | 'tag' | 'top3'>(null);

  const at = $derived({ date, id: entry.id });
  const focused = $derived(entry.mark === 'task' ? focusedLabel(focusedUnder(ctx.day(date) ?? ctx.page(date), entry.id)) : '');
  const openTask = $derived(entry.mark === 'task' && entry.state === 'open');
  const canMove = $derived(openTask || ((entry.mark === 'event' || entry.mark === 'note') && kindOf(date) !== 'someday'));
  const top3Here = $derived(hasTop3(date));
  const canCancel = $derived(entry.mark === 'task' && (entry.state === 'open' || entry.state === 'cancelled'));

  function toTop3() {
    if (inTop3) void ctx.run('top3.remove', at);
    else if (slots.length >= 3) pop = 'top3';
    else void ctx.run('top3.add', at);
  }

  const canTag = $derived(entry.mark !== 'mood' && entry.mark !== 'focus');
  const canTop3 = $derived(top3Here && (openTask || inTop3));
  const canDone = $derived(entry.mark === 'task' && entry.state !== 'cancelled');

  /** Right-click on the line: what you can do with it, in words, before the usual menu. */
  function oncontextmenu() {
    if (entry.mark === 'focus') return;
    const KINDS = [['task', 'Task'], ['event', 'Event'], ['note', 'Note'], ['mood', 'Mood']] as const;
    const items: Array<Offered | false> = [
      canDone && { icon: entry.state === 'done' ? 'arrow-counter-clockwise' : 'check', label: entry.state === 'done' ? 'Not done' : 'Done', keys: 'Space', run: () => void ctx.run('entry.done', at) },
      canTop3 && { icon: 'number-circle-one', label: inTop3 ? 'Take out of Top 3' : 'Make Top 3', keys: 'T', run: toTop3 },
      canMove && { icon: 'arrow-right', label: kindOf(date) === 'someday' ? 'Plan it…' : 'Move to…', keys: 'M', run: () => (pop = 'move') },
      canTag && { icon: 'hash', label: 'Tag…', keys: '#', run: () => (pop = 'tag') },
      { icon: 'pencil-simple', label: 'Edit', keys: 'E', run: () => onedit(true) },
      'line',
      // Change what the line is (report 26 Nov).
      ...KINDS.filter(([k]) => k !== entry.mark).map(([k, name]): ContextItem => ({ icon: 'swap', label: `Make it ${k === 'event' ? 'an' : 'a'} ${name.toLowerCase()}`, run: () => void ctx.run('entry.setMark', { ...at, mark: k }) })),
      'line',
      canCancel && { icon: 'x', label: entry.state === 'cancelled' ? 'Bring back' : 'Cancel', run: () => void ctx.run('entry.cancel', at) },
      { icon: 'archive', label: 'Archive', run: () => void ctx.run('entry.archive', at) },
    ];
    offerMenu(items.filter((i): i is Offered => !!i));
  }

  function step(from: HTMLElement, by: number) {
    const rows = [...(from.closest('[data-rows]')?.querySelectorAll<HTMLElement>('[data-row]') ?? [])];
    rows[rows.indexOf(from) + by]?.focus();
  }

  function onkeydown(event: KeyboardEvent) {
    if (editing || event.target !== event.currentTarget) return;
    const row = event.currentTarget as HTMLElement;
    const key = event.key.toLowerCase();
    if (key === 'arrowdown' || key === 'arrowup') step(row, key === 'arrowdown' ? 1 : -1);
    else if (key === ' ') void ctx.run('entry.done', at);
    else if (key === 'e' || key === 'enter') onedit(true);
    else if (key === 't' && top3Here && (openTask || inTop3)) toTop3();
    else if (key === 'm' && canMove) pop = 'move';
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
  <!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
  <div class="wrap" class:holding={pop} data-row data-id={entry.id} tabindex="0" {onkeydown} ondblclick={() => entry.mark !== 'focus' && onedit(true)} {oncontextmenu} role="listitem">
    <Row {entry} {rank} {focused} today={ctx.today} ontoggle={() => ctx.run('entry.done', at)} ontag={canTag ? () => (pop = 'tag') : undefined}>
      {#snippet actions()}
        {#if planLink && openTask}<button class="plan label-s" tabindex="-1" onclick={(e) => { e.stopPropagation(); pop = 'move'; }}>plan it</button>{/if}
        {#if entry.mark !== 'focus'}
          <span class="diamonds">
            {#if canDone && entry.state === 'open'}
              <button class="word label-s" tabindex="-1" title="Done (Space)" onclick={(e) => { e.stopPropagation(); void ctx.run('entry.done', at); }}><Icon name="check" size={13} weight="bold" />Done</button>
            {/if}
            {#if canTop3}
              <button class="word label-s" class:on={inTop3 || pop === 'top3'} tabindex="-1" title={inTop3 ? 'Take out of Top 3 (T)' : 'Make Top 3 (T)'} onclick={(e) => { e.stopPropagation(); toTop3(); }}><Icon name="number-circle-one" size={13} weight="bold" />Top 3</button>
            {/if}
            {#if canMove}<ActionDiamond icon="arrow-right" title={kindOf(date) === 'someday' ? 'Plan it (M)' : 'Move (M)'} active={pop === 'move'} onclick={() => (pop = 'move')} />{/if}
            {#if canCancel}<ActionDiamond icon="x" title={entry.state === 'cancelled' ? 'Bring back' : 'Cancel'} onclick={() => ctx.run('entry.cancel', at)} />{/if}
            {#if entry.mark !== 'mood'}<ActionDiamond icon="hash" title="Tag (#)" active={pop === 'tag'} onclick={() => (pop = 'tag')} />{/if}
            <ActionDiamond icon="pencil-simple" title="Edit (E)" onclick={() => onedit(true)} />
          </span>
        {/if}
      {/snippet}
    </Row>

    {#if pop === 'move'}
      <MovePicker from={date} today={ctx.today} laterToo={openTask} onclose={() => (pop = null)}
        onpick={(to) => { pop = null; void ctx.run('entry.move', { ...at, to }); }} />
    {:else if pop === 'tag'}
      <TagPicker tags={ctx.tags} current={entry.tag} onclose={() => (pop = null)}
        onpick={(tag) => { pop = null; void ctx.run('entry.setTag', { ...at, tag }); }} />
    {:else if pop === 'top3'}
      <Top3Full text={entry.text} {slots} onclose={() => (pop = null)}
        onpick={(replaceId) => { pop = null; void ctx.run('top3.replace', { ...at, replaceId }); }} />
    {/if}
  </div>
{/if}

<style>
  .wrap { position: relative; min-width: 0; border-radius: var(--radius-row); outline: none; } /* min-width: a long line shortens its words, never the actions */
  .wrap:hover :global(.row:not(.top)), .wrap:focus-visible :global(.row:not(.top)), .holding :global(.row:not(.top)) { background: var(--accent-sky-soft); }
  .wrap:focus-visible { box-shadow: var(--focus-ring); }
  /* Found by Search: a sky outline that fades after a moment. */
  .wrap:global(.found) { box-shadow: 0 0 0 2px var(--accent-sky); background: var(--accent-sky-soft); transition: box-shadow 0.6s, background 0.6s; }
  .diamonds { display: none; gap: 0; align-items: center; }
  /* The two everyday actions say their name (bug report 21 Nov: diamonds alone weren't found). */
  .word {
    display: inline-flex; align-items: center; gap: 4px; height: 24px; margin-right: 4px; padding: 0 8px;
    border: 1px solid var(--line-default); border-radius: var(--radius-button); background: var(--bg-surface);
    color: var(--ink-secondary); font-weight: 600; cursor: pointer; white-space: nowrap;
  }
  .word:hover, .word.on { border-color: var(--accent-sky); background: var(--accent-sky-soft); color: var(--accent-sky-deep); }
  .plan { padding: 0 6px; border: none; background: none; cursor: pointer; color: var(--accent-sky-deep); font-weight: 600; }
  .plan:hover { text-decoration: underline; }
  .wrap:hover .diamonds, .wrap:focus-visible .diamonds, .holding .diamonds { display: flex; }
</style>
