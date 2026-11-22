<script lang="ts">
  import Icon from '../../../ui/Icon.svelte';
  import { showTime } from '../../../core/rules/showtime.svelte';
  import MarkIcon from '../../../ui/Mark.svelte';
  // The open line (Figma "Journal / open line"): mark diamonds, the text,
  // then the tag it will get (Me unless you type #…), the calendar diamond
  // (pick a day) and Add. Tab moves to the next mark; Enter or Add saves
  // and leaves the line open for the next one.
  // While typing, a chip shows where the line lands ("→ Fri 21 Nov");
  // × on it keeps the words as plain text. A page can offer its own target
  // (Month: the picked date, Future: the month pill) as `target`.
  import { parseDraft } from '../../../core/format/draft';
  import type { Mark } from '../../../core/model';
  import { monthName, shortDate } from '../../../core/rules/time';
  import Tag from '../../../ui/Tag.svelte';
  import DateDiamonds from '../../../kit/DateDiamonds.svelte';
  import Popover from '../../../kit/Popover.svelte';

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

  const draft = $derived(text.trim() ? parseDraft(mark, text, today, { ignoreDate: ignoreDate || noDates, months }) : null);
  const typed = $derived(draft?.date ? (draft.date !== date ? shortDate(draft.date) : null) : draft?.month ? monthName(draft.month, today) : null);
  const asEvent = $derived(draft?.entry.mark === 'event' && mark !== 'event' ? draft.entry.time : null);
  const tag = $derived(draft ? draft.entry.tag : mark === 'mood' ? undefined : 'me');

  let field = $state<HTMLInputElement>();
  /** Enter, or a click on Add (Chiesa 21 Nov: "can't be sent using a click"). */
  function save() {
    if (!text.trim()) return;
    onsave(mark, text, ignoreDate, pickedDay);
    text = ''; // stay open for the next line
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
  <div class="marks" role="radiogroup" aria-label="Kind of line">
    {#each marks as option}
      <button class="pick" class:active={mark === option} role="radio" aria-checked={mark === option}
        title={NAMES[option]} aria-label={NAMES[option]} onclick={() => (mark = option)}>
        <span class="glyph"><MarkIcon mark={option} /></span>
      </button>
    {/each}
    <!-- The marks are named, not just drawn (audit I3): the chosen one says what it is. -->
    <span class="mark-name" aria-hidden="true">{NAMES[mark]}</span>
  </div>
  <input class="body-m" bind:this={field} {placeholder} bind:value={text} {onkeydown} oninput={() => (ignoreDate = false)} use:focus />
  {#if asEvent}<span class="chip" title="A time makes it an event"><MarkIcon mark="event" size={11} /> {showTime(asEvent)}</span>{/if}
  {#if typed}
    <span class="chip">→ {typed}<button title="Keep the words as text" aria-label="Keep the words as text" onclick={() => (ignoreDate = true)}><Icon name="x" size={10} weight="bold" /></button></span>
  {:else if pickedDay}
    <span class="chip">→ {shortDate(pickedDay)}<button title="Clear" aria-label="Clear the day" onclick={() => (pickedDay = undefined)}><Icon name="x" size={10} weight="bold" /></button></span>
  {:else if target}
    <span class="chip">{target}{#if onclearTarget}<button title="Clear" aria-label="Clear" onclick={onclearTarget}><Icon name="x" size={10} weight="bold" /></button>{/if}</span>
  {/if}
  {#if tag}<Tag {tag} faint={!draft || !/#/.test(text)} />{/if}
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
  .marks { display: flex; gap: 3px; }
  /* The mark picker: 18 px diamonds, the chosen one sky. */
  .pick { position: relative; width: 28px; height: 28px; margin: -5px; padding: 0; border: none; background: none; cursor: pointer; }
  .pick::before { content: ''; position: absolute; inset: 7.6px; transform: rotate(45deg); background: var(--bg-surface); border: 1px solid var(--line-default); border-radius: 1.5px; }
  .pick.active::before { background: var(--accent-sky); border-color: var(--accent-sky); }
  .mark-name { align-self: center; min-width: 38px; margin-left: 4px; font: 600 12px/1 var(--font-text); color: var(--ink-secondary); }
  .glyph { position: relative; display: grid; place-items: center; height: 100%; color: var(--ink-secondary); font: 700 12px/1 var(--font-text); }
  .active .glyph { color: var(--ink-on-fill); }
  /* The words you type always keep room (flow review 20 Nov: chips squeezed them to one letter);
     160 px so marks, words, tag, calendar and Add fit one row on the Day page (472 px). */
  input { flex: 1 1 160px; min-width: 160px; height: 32px; padding-left: 4px; border: none; background: none; outline: none; user-select: text; }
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
