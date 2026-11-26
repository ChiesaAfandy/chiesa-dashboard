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
  import DateDiamonds from '../../../kit/DateDiamonds.svelte';
  import Popover from '../../../kit/Popover.svelte';
  import TagPicker from './TagPicker.svelte';
  import { tagList } from '../../../ui/tagList';

  let {
    today,
    date = today,
    marks = ['task', 'event', 'note', 'mood'],
    months = false,
    noDates = false,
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
  let picking = $state(false);
  let pickMonth = $state('');
  let choosing = $state<null | 'mark' | 'time' | 'tag'>(null);
  /** Picked with the clock key: "15.00". Typed times still work too. */
  let pickedTime = $state('');
  /** Picked with the tag key; a typed #tag wins. */
  let pickedTag = $state<string | undefined>();

  const draft = $derived(text.trim() ? parseDraft(mark, text, today, { ignoreDate: ignoreDate || noDates, months }) : null);
  const typed = $derived(draft?.date ? (draft.date !== date ? shortDate(draft.date) : null) : draft?.month ? monthName(draft.month, today) : null);
  const asEvent = $derived(draft?.entry.mark === 'event' && mark !== 'event' ? draft.entry.time : null);
  const typedTag = $derived(!!text && /(^|\s)#\w/.test(text));
  const tag = $derived(mark === 'mood' ? undefined : typedTag && draft ? draft.entry.tag : (pickedTag ?? 'me'));

  let field = $state<HTMLInputElement>();
  /** Enter, or a click on Add (Chiesa 21 Nov: "can't be sent using a click"). */
  function save() {
    if (!text.trim()) return;
    // The pickers write what you could have typed: "15.00 …" makes an event, "#wo" the tag.
    let line = text.trim();
    if (pickedTime && mark !== 'mood' && mark !== 'note') line = `${pickedTime} ${line}`;
    if (pickedTag && !typedTag && mark !== 'mood') line = `${line} #${pickedTag}`;
    onsave(pickedTime && mark === 'task' ? 'event' : mark, line, ignoreDate, pickedDay);
    text = ''; // stay open for the next line (the tag and day stay picked; the time goes)
    pickedTime = '';
    ignoreDate = false;
    field?.focus();
  }
  const HOURS = Array.from({ length: 24 }, (_, h) => String(h).padStart(2, '0'));
  const MINUTES = ['00', '15', '30', '45'];
  let hour = $state('09');
  /** The hour keys follow Settings → Time format: "15" or "3 PM". */
  const hourLabel = (h: string) => (timeFormat.hour24 ? h : `${Number(h) % 12 || 12} ${Number(h) < 12 ? 'AM' : 'PM'}`);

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

  function openPicker() {
    pickMonth = (pickedDay ?? date ?? today).slice(0, 7);
    picking = !picking;
  }
  function shiftMonth(by: number) {
    const [y, m] = pickMonth.split('-').map(Number);
    const d = new Date(y, m - 1 + by, 1, 12);
    pickMonth = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  }

  function focus(node: HTMLInputElement) {
    if (autofocus) node.focus();
  }
</script>

<div class="line">
  <span class="kind-wrap">
    <button class="kind" class:on={choosing === 'mark'} disabled={marks.length < 2} title="Kind of line · Tab" aria-haspopup="menu"
      onclick={() => (choosing = choosing === 'mark' ? null : 'mark')}>
      <span class="glyph"><MarkIcon mark={mark} /></span>{NAMES[mark]}{#if marks.length > 1}<Icon name="caret-down" size={10} weight="bold" />{/if}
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
  <input class="body-m" bind:this={field} {placeholder} bind:value={text} {onkeydown} oninput={() => (ignoreDate = false)} use:focus />
  {#if asEvent}<span class="chip" title="A time makes it an event"><MarkIcon mark="event" size={11} /> {showTime(asEvent)}</span>{/if}
  {#if typed}
    <span class="chip">→ {typed}<button title="Keep the words as text" aria-label="Keep the words as text" onclick={() => (ignoreDate = true)}><Icon name="x" size={10} weight="bold" /></button></span>
  {:else if pickedDay}
    <span class="chip">→ {shortDate(pickedDay)}<button title="Clear" aria-label="Clear the day" onclick={() => (pickedDay = undefined)}><Icon name="x" size={10} weight="bold" /></button></span>
  {:else if target}
    <span class="chip">{target}{#if onclearTarget}<button title="Clear" aria-label="Clear" onclick={onclearTarget}><Icon name="x" size={10} weight="bold" /></button>{/if}</span>
  {/if}
  {#if mark !== 'note' && mark !== 'mood'}
    <span class="pop-wrap">
      {#if pickedTime}
        <span class="chip"><MarkIcon mark="event" size={11} /> {showTime(pickedTime)}<button title="Clear the time" aria-label="Clear the time" onclick={() => (pickedTime = '')}><Icon name="x" size={10} weight="bold" /></button></span>
      {:else}
        <button class="mini" class:on={choosing === 'time'} title="Pick a time (makes it an event)" aria-label="Pick a time" onclick={() => (choosing = choosing === 'time' ? null : 'time')}><Icon name="clock" size={14} weight="bold" /></button>
      {/if}
      {#if choosing === 'time'}
        <Popover title="Time" width={300} onclose={() => (choosing = null)}>
          <div class="hours">{#each HOURS as h}<button class:current={hour === h} onclick={() => (hour = h)}>{hourLabel(h)}</button>{/each}</div>
          <div class="minutes">{#each MINUTES as m}<button onclick={() => { pickedTime = `${hour}.${m}`; choosing = null; field?.focus(); }}>{showTime(`${hour}.${m}`)}</button>{/each}</div>
        </Popover>
      {/if}
    </span>
  {/if}
  {#if tag}
    <span class="pop-wrap">
      <button class="tagkey" title="Pick a tag" aria-label="Pick a tag" onclick={() => (choosing = choosing === 'tag' ? null : 'tag')}><Tag {tag} faint={!typedTag && !pickedTag} /></button>
      {#if choosing === 'tag'}
        <TagPicker tags={tagList()} current={tag} onclose={() => (choosing = null)} onpick={(key) => { pickedTag = key; choosing = null; field?.focus(); }} />
      {/if}
    </span>
  {/if}
  {#if !noDates}
    <span class="cal-wrap">
      <button class="cal" class:on={picking || pickedDay} title="Pick a day" aria-label="Pick a day" onclick={openPicker}><span></span></button>
      {#if picking}
        <Popover title="Write to a day" width={290} onclose={() => (picking = false)}>
          <div class="months">
            <button onclick={() => shiftMonth(-1)} aria-label="Month before">‹</button>
            <b>{monthName(pickMonth, today)}</b>
            <button onclick={() => shiftMonth(1)} aria-label="Month after">›</button>
          </div>
          <DateDiamonds month={pickMonth} {today} selected={pickedDay} size={34} onpick={(day) => { pickedDay = day; picking = false; }} />
        </Popover>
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
  .kind { display: inline-flex; align-items: center; gap: 5px; height: 26px; padding: 0 8px 0 4px; border: 1px solid var(--line-default); border-radius: var(--radius-row); background: var(--bg-surface); color: var(--ink-secondary); font: 700 12px/1 var(--font-text); cursor: pointer; }
  .kind:disabled { cursor: default; border-color: transparent; background: none; }
  .kind:not(:disabled):hover, .kind.on { border-color: var(--accent-sky); background: var(--accent-sky-soft); color: var(--accent-sky-deep); }
  .glyph { display: grid; place-items: center; width: 16px; height: 16px; color: var(--accent-sky-deep); font: 700 12px/1 var(--font-text); }
  .option { display: flex; align-items: center; gap: 8px; width: 100%; padding: 6px 8px; border: none; background: none; border-radius: var(--radius-row); cursor: pointer; font: 600 14px/1.3 var(--font-text); color: var(--ink-primary); text-align: left; }
  .option:hover, .option.current { background: var(--accent-sky-soft); }
  .mini { width: 26px; height: 26px; display: grid; place-items: center; padding: 0; border: 1px solid var(--line-default); border-radius: var(--radius-row); background: var(--bg-surface); color: var(--ink-secondary); cursor: pointer; }
  .mini:hover, .mini.on { border-color: var(--accent-sky); background: var(--accent-sky-soft); color: var(--accent-sky-deep); }
  .tagkey { padding: 0; border: 0; background: none; border-radius: var(--radius-chip); cursor: pointer; display: flex; }
  .tagkey:hover { box-shadow: 0 0 0 2px var(--accent-sky); }
  .hours { display: grid; grid-template-columns: repeat(6, 1fr); gap: 4px; margin-bottom: 8px; }
  .minutes { display: grid; grid-template-columns: repeat(4, 1fr); gap: 4px; }
  .hours button, .minutes button { height: 28px; border: 1px solid var(--line-default); border-radius: var(--radius-row); background: var(--bg-surface); color: var(--ink-primary); font: 600 12px var(--font-text); cursor: pointer; font-variant-numeric: tabular-nums; white-space: nowrap; padding: 0 2px; }
  .hours button.current { background: var(--accent-sky); border-color: var(--accent-sky); color: var(--ink-on-fill); }
  .minutes button:hover, .hours button:hover { border-color: var(--accent-sky); }
  /* The words you type always keep room (flow review 20 Nov: chips squeezed them to one letter);
     160 px so marks, words, tag, calendar and Add fit one row on the Day page (472 px). */
  input { flex: 1 1 140px; min-width: 140px; height: 32px; padding-left: 4px; border: none; background: none; outline: none; user-select: text; }
  input:focus-visible { box-shadow: none; }
  input::placeholder { color: var(--ink-placeholder); }
  .chip { display: inline-flex; align-items: center; gap: 4px; height: 20px; padding: 0 8px; color: var(--accent-sky-deep); background: var(--accent-sky-soft); border-radius: var(--radius-chip); font: 700 12px/1 var(--font-text); white-space: nowrap; }
  .chip button { padding: 0 2px; border: none; background: none; color: inherit; cursor: pointer; font: inherit; }
  .cal-wrap { position: relative; display: flex; }
  .cal { position: relative; width: 28px; height: 28px; margin: -3px; padding: 0; border: none; background: none; cursor: pointer; }
  .cal::before { content: ''; position: absolute; inset: 6.2px; transform: rotate(45deg); background: var(--bg-surface); border: 1px solid var(--line-default); border-radius: 2px; }
  .cal span { position: absolute; left: 10px; top: 11px; width: 8px; height: 7px; border: 1.2px solid var(--ink-secondary); border-top-width: 2.4px; border-radius: 1.5px; }
  .cal:hover::before, .cal.on::before { border-color: var(--accent-sky); background: var(--accent-sky-soft); }
  .months { display: flex; align-items: center; justify-content: space-between; margin: 0 4px 6px; font: 600 13px var(--font-text); }
  .months button { width: 28px; height: 28px; border: 1px solid var(--line-default); border-radius: 14px; background: var(--bg-surface); cursor: pointer; }
  .add { flex: none; gap: 4px; }
</style>
