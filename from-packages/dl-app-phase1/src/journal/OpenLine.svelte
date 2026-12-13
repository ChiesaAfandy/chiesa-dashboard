<script lang="ts">
  // The open line: pick a mark, type, press Enter. Tab moves to the next mark.
  // "#wo" sets the tag; for an event, a time at the front ("19.00 Kelas") is its time.
  import type { Mark } from '../core/model';

  let {
    placeholder = 'write the next line…',
    onsave,
    oncancel,
  }: {
    placeholder?: string;
    onsave: (mark: Mark, text: string) => void;
    oncancel?: () => void;
  } = $props();

  const MARKS: Array<{ mark: Mark; name: string }> = [
    { mark: 'task', name: 'Task' },
    { mark: 'event', name: 'Event' },
    { mark: 'note', name: 'Note' },
    { mark: 'mood', name: 'Mood' },
  ];

  let mark = $state<Mark>('task');
  let text = $state('');

  function onkeydown(event: KeyboardEvent) {
    if (event.key === 'Tab') {
      event.preventDefault();
      const step = event.shiftKey ? MARKS.length - 1 : 1;
      mark = MARKS[(MARKS.findIndex((m) => m.mark === mark) + step) % MARKS.length].mark;
    } else if (event.key === 'Enter' && text.trim()) {
      onsave(mark, text);
      text = ''; // stay open for the next line
    } else if (event.key === 'Escape') {
      event.stopPropagation();
      oncancel?.();
    }
  }

  function focus(node: HTMLInputElement) {
    node.focus();
  }
</script>

<div class="line">
  <div class="marks" role="radiogroup" aria-label="Kind of line">
    {#each MARKS as option}
      <button class="pick {option.mark}" class:active={mark === option.mark} role="radio" aria-checked={mark === option.mark}
        title={option.name} aria-label={option.name} onclick={() => (mark = option.mark)}>
        {#if option.mark === 'task'}<span class="diamond"></span>{:else if option.mark === 'event'}<span class="ring"></span>{:else if option.mark === 'note'}–{:else}={/if}
      </button>
    {/each}
  </div>
  <input class="body-m" {placeholder} bind:value={text} {onkeydown} use:focus />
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
  .key { padding: 1px 6px; color: var(--ink-secondary); border: 1px solid var(--line-default); border-radius: 5px; }
</style>
