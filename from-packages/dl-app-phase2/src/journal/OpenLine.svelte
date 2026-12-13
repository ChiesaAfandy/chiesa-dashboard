<script lang="ts">
  // The open line: pick a mark, type, press Enter. Tab moves to the next mark.
  // While typing, a chip shows where the line will land ("→ Fri 21 Nov");
  // × on the chip keeps the words as plain text instead.
  import { parseDraft } from '../core/format/draft';
  import type { Mark } from '../core/model';
  import { shortDate } from '../core/rules/time';

  let {
    today,
    date = today,
    placeholder = 'write the next line…',
    autofocus = false,
    onsave,
    oncancel,
    onup,
  }: {
    today: string;
    /** The page's day: a line without a day word lands here. */
    date?: string;
    placeholder?: string;
    autofocus?: boolean;
    onsave: (mark: Mark, text: string, ignoreDate: boolean) => void;
    oncancel?: () => void;
    /** ↑ on an empty line: edit the last entry. */
    onup?: () => void;
  } = $props();

  const MARKS: Array<{ mark: Mark; name: string }> = [
    { mark: 'task', name: 'Task' },
    { mark: 'event', name: 'Event' },
    { mark: 'note', name: 'Note' },
    { mark: 'mood', name: 'Mood' },
  ];

  let mark = $state<Mark>('task');
  let text = $state('');
  let ignoreDate = $state(false);

  const draft = $derived(text.trim() ? parseDraft(mark, text, today, { ignoreDate }) : null);
  const lands = $derived(draft?.date && draft.date !== date ? draft.date : null);
  const asEvent = $derived(draft?.entry.mark === 'event' && mark !== 'event' ? draft.entry.time : null);

  function onkeydown(event: KeyboardEvent) {
    if (event.key === 'Tab') {
      event.preventDefault();
      const step = event.shiftKey ? MARKS.length - 1 : 1;
      mark = MARKS[(MARKS.findIndex((m) => m.mark === mark) + step) % MARKS.length].mark;
    } else if (event.key === 'Enter' && text.trim()) {
      onsave(mark, text, ignoreDate);
      text = ''; // stay open for the next line
      ignoreDate = false;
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
  <div class="marks" role="radiogroup" aria-label="Kind of line">
    {#each MARKS as option}
      <button class="pick" class:active={mark === option.mark} role="radio" aria-checked={mark === option.mark}
        title={option.name} aria-label={option.name} onclick={() => (mark = option.mark)}>
        {#if option.mark === 'task'}<span class="diamond"></span>{:else if option.mark === 'event'}<span class="ring"></span>{:else if option.mark === 'note'}–{:else}={/if}
      </button>
    {/each}
  </div>
  <input class="body-m" {placeholder} bind:value={text} {onkeydown} oninput={() => (ignoreDate = false)} use:focus />
  {#if asEvent}<span class="chip label-s" title="A time in front makes it an event">○ {asEvent}</span>{/if}
  {#if lands}
    <span class="chip label-s">→ {shortDate(lands)}<button title="Keep the words as text" aria-label="Keep the words as text" onclick={() => (ignoreDate = true)}>×</button></span>
  {/if}
  <span class="key label-s">Enter</span>
</div>

<style>
  .line {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    height: 40px;
    padding: 0 var(--space-2);
    background: var(--bg-surface);
    border: 1px dashed var(--line-default);
    border-radius: var(--radius-row);
  }
  .line:focus-within { border-color: var(--accent-sky); border-style: solid; }
  .marks { display: flex; gap: 2px; }
  .pick {
    width: 22px;
    height: 22px;
    display: grid;
    place-items: center;
    padding: 0;
    color: var(--ink-secondary);
    background: none;
    border: 1px solid transparent;
    border-radius: var(--radius-chip);
    cursor: pointer;
    font: 700 13px/1 var(--font-text);
  }
  .pick.active { color: var(--accent-sky-deep); background: var(--accent-sky-soft); border-color: var(--accent-sky); }
  .diamond { width: 8px; height: 8px; transform: rotate(45deg); border: 1.5px solid currentColor; border-radius: 1px; }
  .ring { width: 8px; height: 8px; border: 1.5px solid currentColor; border-radius: 50%; }
  input { flex: 1; min-width: 0; height: 100%; border: none; background: none; outline: none; user-select: text; }
  input:focus-visible { box-shadow: none; }
  input::placeholder { color: var(--ink-placeholder); }
  .chip { display: inline-flex; align-items: center; gap: 4px; padding: 2px 8px; color: var(--accent-sky-deep); background: var(--accent-sky-soft); border-radius: var(--radius-chip); font-weight: 700; white-space: nowrap; }
  .chip button { padding: 0 2px; border: none; background: none; color: inherit; cursor: pointer; font: inherit; }
  .key { padding: 1px 6px; color: var(--ink-secondary); border: 1px solid var(--line-default); border-radius: 5px; }
</style>
