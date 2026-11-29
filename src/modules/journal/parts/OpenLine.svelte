<script lang="ts">
  import Icon from '../../../ui/Icon.svelte';
  import { showTime, timeFormat } from '../../../core/rules/showtime.svelte';
  import MarkIcon from '../../../ui/Mark.svelte';
  // The open line (Figma "Journal / open line"): the kind of line (one key that opens
  // its menu: Task · Event · Note · Mood; Tab still cycles), the text, a time, the tag
  // and the calendar diamond (pick a day), then Add. Enter or Add saves and leaves the
  // line open for the next one. Report 26 Nov: "instead of all 4, more compact" and
  // "a time picker and a tag picker here".
  // While typing, a chip shows where the line lands ("→ Fri 21 Nov");
  // × on it keeps the words as plain text. A page can offer its own target
  // (Month: the picked date, Future: the month pill) as `target`.
  import { parseDraft } from '../../../core/format/draft';
  import type { Mark } from '../../../core/model';
  import { monthName, shortDate } from '../../../core/rules/time';
  import Tag from '../../../ui/Tag.svelte';
  import WhenPicker from '../../../kit/WhenPicker.svelte';
  import Popover from '../../../kit/Popover.svelte';
  import TagPicker from './TagPicker.svelte';
  import { tagList } from '../../../ui/tagList';

  let {
    today,
    date = today,
    marks = ['task', 'event', 'note', 'mood'],
    months = false,
    noDates = false,
    bare = false,
    target,
    placeholder = 'write the next line…',
    autofocus = false,
    onsave,
    oncancel,
    onup,
    onclearTarget,
  }: {
    today: string;
    /** The page's day: a line without a day word lands here. */
    date?: string;
    /** Which marks this page offers (Day: all four; Someday: just the task). */
    marks?: Mark[];
    /** Read month words too ("jan"): Month and Future. */
    months?: boolean;
    /** Ignore day words (Someday, Routines); also hides the calendar diamond. */
    noDates?: boolean;
    /** Only the words and the tag (Someday: an idea has no kind to pick and no time). */
    bare?: boolean;
    /** The page's own pick, shown as the chip while nothing typed overrides it. */
    target?: string;
    placeholder?: string;
    autofocus?: boolean;
    /** `day` is set when a day was picked with the calendar diamond. */
    onsave: (mark: Mark, text: string, ignoreDate: boolean, day?: string) => void;
    oncancel?: () => void;
    /** ↑ on an empty line: edit the last entry. */
    onup?: () => void;
    /** × on the page's own chip. */
    onclearTarget?: () => void;
  } = $props();

  const NAMES: Record<Mark, string> = { task: 'Task', event: 'Event', note: 'Note', mood: 'Mood', focus: 'Focus' };

  let mark = $state<Mark>('task');
  let text = $state('');
  let ignoreDate = $state(false);
  let pickedDay = $state<string | undefined>();
  let choosing = $state<null | 'mark' | 'when' | 'tag'>(null);
  /** Notes and moods have no time of their own. */
  const canTime = $derived(mark !== 'note' && mark !== 'mood');
  /** Picked with the clock key: "15.00". Typed times still work too. */
  let pickedTime = $state('');
  let pickedEnd = $state('');
  /** Picked with the tag key; a typed #tag wins. */
  let pickedTag = $state<string | undefined>();

  // On a day that isn't today (filling in the past, or a planned day), typed day words stay words: you're
  // writing into that day (report 27 Nov: "…WO besok" on 29 Oct went to tomorrow). The When key still sends it.
  const otherDay = $derived(!!date && /^\d{4}-\d{2}-\d{2}$/.test(date) && date !== today);
  const draft = $derived(text.trim() ? parseDraft(mark, text, today, { ignoreDate: ignoreDate || noDates || otherDay, months }) : null);
  const typed = $derived(draft?.date ? (draft.date !== date ? shortDate(draft.date) : null) : draft?.month ? monthName(draft.month, today) : null);
  /** A time typed in the words ("7-9 Kelas"): shown as a chip so you can see it was read as a time. */
  const typedTime = $derived(!pickedTime && draft?.entry.time ? (draft.entry.endTime ? `${showTime(draft.entry.time)}–${showTime(draft.entry.endTime)}` : showTime(draft.entry.time)) : null);
  const pickedLabel = $derived(pickedTime ? (pickedEnd ? `${showTime(pickedTime)}–${showTime(pickedEnd)}` : showTime(pickedTime)) : '');
  const typedTag = $derived(!!text && /(^|\s)#\w/.test(text));
  const tag = $derived(mark === 'mood' ? undefined : typedTag && draft ? draft.entry.tag : (pickedTag ?? 'me'));

  let field = $state<HTMLInputElement>();
  /** Enter, or a click on Add (Chiesa 21 Nov: "can't be sent using a click"). */
  function save() {
    if (!text.trim()) return;
    // The pickers write what you could have typed: "15.00–16.00 …" the time, "#wo" the tag.
    let line = text.trim();
    if (pickedTime && mark !== 'mood' && mark !== 'note') line = `${pickedEnd ? `${pickedTime}–${pickedEnd}` : pickedTime} ${line}`;
    if (pickedTag && !typedTag && mark !== 'mood') line = `${line} #${pickedTag}`;
    onsave(mark, line, ignoreDate || otherDay, pickedDay);
    text = ''; // stay open for the next line (the tag and day stay picked; the time goes)
    pickedTime = '';
    pickedEnd = '';
    ignoreDate = false;
    field?.focus();
  }

  function onkeydown(event: KeyboardEvent) {
    if (event.key === 'Tab' && marks.length > 1) {
      event.preventDefault();
      const step = event.shiftKey ? marks.length - 1 : 1;
      mark = marks[(marks.indexOf(mark) + step) % marks.length];
    } else if (event.key === 'Enter' && text.trim()) {
      save();
    } else if (event.key === 'ArrowUp' && !text && onup) {
      event.preventDefault();
      onup();
    } else if (event.key === 'Escape' && oncancel) {
      event.stopPropagation();
      oncancel();
    }
  }


  function focus(node: HTMLInputElement) {
    if (autofocus) node.focus();
  }
</script>

<div class="line">
  {#if !bare}
  <span class="kind-wrap">
    <button class="kind" class:on={choosing === 'mark'} disabled={marks.length < 2} title="Kind of line · Tab" aria-haspopup="menu"
      onclick={() => (choosing = choosing === 'mark' ? null : 'mark')}>
      <span class="glyph"><MarkIcon mark={mark} /></span>{NAMES[mark]}{#if marks.length > 1}<Icon name="caret-down" size={12} weight="bold" />{/if}
    </button>
    {#if choosing === 'mark'}
      <Popover title="Kind of line" width={180} onclose={() => (choosing = null)}>
        {#each marks as option}
          <button class="option" class:current={mark === option} onclick={() => { mark = option; choosing = null; field?.focus(); }}>
            <span class="glyph"><MarkIcon mark={option} /></span>{NAMES[option]}
          </button>
        {/each}
      </Popover>
    {/if}
  </span>
  {/if}
  <input class="body-m" bind:this={field} {placeholder} bind:value={text} {onkeydown} oninput={() => (ignoreDate = false)} use:focus />
  {#if typedTime}<span class="chip"><Icon name="clock" size={12} weight="bold" /> {typedTime}</span>{/if}
  {#if typed}
    <span class="chip">→ {typed}<button title="Keep the words as text" aria-label="Keep the words as text" onclick={() => (ignoreDate = true)}><Icon name="x" size={12} weight="bold" /></button></span>
  {:else if pickedDay}
    <span class="chip">→ {shortDate(pickedDay)}<button title="Clear the day" aria-label="Clear the day" onclick={() => (pickedDay = undefined)}><Icon name="x" size={12} weight="bold" /></button></span>
  {:else if target}
    <span class="chip">{target}{#if onclearTarget}<button title="Clear" aria-label="Clear" onclick={onclearTarget}><Icon name="x" size={12} weight="bold" /></button>{/if}</span>
  {/if}
  {#if pickedTime && canTime}
    <span class="chip"><Icon name="clock" size={12} weight="bold" /> {pickedLabel}<button title="Clear the time" aria-label="Clear the time" onclick={() => { pickedTime = ''; pickedEnd = ''; }}><Icon name="x" size={12} weight="bold" /></button></span>
  {/if}
  {#if tag}
    <span class="pop-wrap">
      <button class="tagkey" title="Pick a tag" aria-label="Pick a tag" onclick={() => (choosing = choosing === 'tag' ? null : 'tag')}><Tag {tag} faint={!typedTag && !pickedTag} /></button>
      {#if choosing === 'tag'}
        <TagPicker tags={tagList()} current={tag} onclose={() => (choosing = null)} onpick={(key) => { pickedTag = key; choosing = null; field?.focus(); }} />
      {/if}
    </span>
  {/if}
  {#if !bare && (!noDates || canTime)}
    <span class="pop-wrap">
      <button class="when-key" class:on={choosing === 'when' || pickedDay || pickedTime} title="When: a day and a time" aria-label="Pick a day and a time" onclick={() => (choosing = choosing === 'when' ? null : 'when')}>
        <Icon name="calendar-dots" size={16} weight="bold" />When
      </button>
      {#if choosing === 'when'}
        <WhenPicker {today} day={pickedDay ?? (/^\d{4}-\d{2}-\d{2}$/.test(date) ? date : undefined)} time={pickedTime} end={pickedEnd} dates={!noDates} times={canTime}
          onclose={() => (choosing = null)}
          onpick={(when) => { pickedDay = when.day && when.day !== date ? when.day : undefined; pickedTime = when.time; pickedEnd = when.end; choosing = null; field?.focus(); }} />
      {/if}
    </span>
  {/if}
  <!-- A real button (it used to be a key label that looked like one): adds the line, keeps the line open. -->
  <button class="btn small main add" disabled={!text.trim()} title="Add the line · Enter" onclick={save}><Icon name="arrow-right" size={12} weight="bold" />Add</button>
</div>

<style>
  .line {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 4px var(--space-2);
    min-height: 40px;
    padding: 4px 8px;
    background: var(--surface-faint);
    border: 1px dashed var(--line-default);
    border-radius: var(--radius-row);
  }
  .line:focus-within { border-color: var(--accent-sky); border-style: solid; background: var(--bg-surface); }
  /* The kind of line: one key with its mark and name; a small menu picks another. */
  .kind-wrap, .pop-wrap { position: relative; display: flex; }
  .kind { display: inline-flex; align-items: center; gap: 5px; height: 32px; padding: 0 8px 0 4px; border: 1px solid var(--line-default); border-radius: var(--radius-row); background: var(--bg-surface); color: var(--ink-secondary); font: 700 12px/1 var(--font-text); cursor: pointer; }
  .kind:disabled { cursor: default; border-color: transparent; background: none; }
  .kind:not(:disabled):hover, .kind.on { border-color: var(--accent-sky); background: var(--accent-sky-soft); color: var(--accent-sky-deep); }
  .glyph { display: grid; place-items: center; width: 16px; height: 16px; color: var(--accent-sky-deep); font: 700 12px/1 var(--font-text); }
  .option { display: flex; align-items: center; gap: 8px; width: 100%; padding: 6px 8px; border: none; background: none; border-radius: var(--radius-row); cursor: pointer; font: 600 14px/1.3 var(--font-text); color: var(--ink-primary); text-align: left; }
  .option:hover, .option.current { background: var(--accent-sky-soft); }
  .tagkey { position: relative; padding: 0; border: 0; background: none; border-radius: var(--radius-chip); cursor: pointer; display: flex; }
  .tagkey::after { content: ''; position: absolute; inset: -6px -4px; }
  .tagkey:hover { box-shadow: 0 0 0 2px var(--accent-sky); }
  /* The words you type always keep room (flow review 20 Nov: chips squeezed them to one letter);
     160 px so marks, words, tag, calendar and Add fit one row on the Day page (472 px). */
  input { flex: 1 1 140px; min-width: 120px; height: 32px; padding-left: 4px; border: none; background: none; outline: none; user-select: text; }
  input:focus-visible { box-shadow: none; }
  input::placeholder { color: var(--ink-placeholder); }
  /* Chips (where it goes, the time) sit on a row of their own under the line, so nothing jumps (report 27 Nov). */
  .chip { order: 20; display: inline-flex; align-items: center; gap: 4px; height: 20px; padding: 0 8px; color: var(--accent-sky-deep); background: var(--accent-sky-soft); border-radius: var(--radius-chip); font: 700 12px/1 var(--font-text); white-space: nowrap; }
  .line:has(> .chip)::after { content: ""; order: 19; flex-basis: 100%; height: 0; }
  .chip button { padding: 0 2px; border: none; background: none; color: inherit; cursor: pointer; font: inherit; }
  .when-key { height: 32px; display: inline-flex; align-items: center; gap: 4px; padding: 0 8px; border: 1px solid var(--line-default); border-radius: var(--radius-button); background: var(--bg-surface); color: var(--ink-secondary); cursor: pointer; font: 700 12px var(--font-text); }
  .when-key:hover, .when-key.on { border-color: var(--accent-sky); background: var(--accent-sky-soft); color: var(--accent-sky-deep); }
  .add { flex: none; gap: 4px; }
</style>
