<script lang="ts">
  // Edit in place: the row becomes a field. Enter saves, Esc cancels.
  // The text is read like the open line: "#fx" changes the tag, "fri" moves it.
  import { untrack } from 'svelte';
  import type { Entry } from '../../../core/model';
  import { placeName } from '../../../core/places';

  let { entry, date, today, onsave, onarchive, oncancel }: {
    entry: Entry;
    date: string;
    today: string;
    onsave: (text: string) => void;
    onarchive: () => void;
    oncancel: () => void;
  } = $props();

  // The line as you would type it (taken once, when editing starts).
  let text = $state(untrack(() => [entry.time, entry.text, entry.tag && entry.mark !== 'mood' ? `#${entry.tag}` : ''].filter(Boolean).join(' ')));

  function onkeydown(event: KeyboardEvent) {
    if (event.key === 'Enter') onsave(text);
    else if (event.key === 'Escape') {
      event.stopPropagation();
      oncancel();
    }
  }

  function onfocusout(event: FocusEvent) {
    const wrapper = event.currentTarget as HTMLElement;
    if (!wrapper.contains(event.relatedTarget as Node)) oncancel();
  }

  function focus(node: HTMLInputElement) {
    node.focus();
    node.select();
  }
</script>

<div class="edit" {onfocusout}>
  <input class="body-m" bind:value={text} {onkeydown} use:focus aria-label="Edit line" />
  <span class="day label-s">{date === today ? 'Today · ' : ''}{placeName(date, today)}</span>
  <button class="archive label-s" onclick={onarchive}>Archive</button>
</div>
<p class="hint label-s">Enter saves · Esc cancels · a day word (“fri”) moves it · Archive keeps it out of the way, with Undo</p>

<style>
  .edit {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    height: 40px;
    padding: 0 6px 0 12px;
    background: var(--bg-surface);
    border: 2px solid var(--accent-sky);
    border-radius: var(--radius-row);
  }
  input { flex: 1; min-width: 0; height: 100%; border: none; background: none; outline: none; user-select: text; }
  input:focus-visible { box-shadow: none; }
  .day { padding: 2px 8px; color: var(--accent-sky-deep); background: var(--accent-sky-soft); border-radius: var(--radius-chip); font-weight: 700; white-space: nowrap; }
  .archive { padding: 3px 10px; color: var(--ink-secondary); background: var(--bg-surface); border: 1px solid var(--line-default); border-radius: var(--radius-chip); cursor: pointer; font-weight: 700; }
  .archive:hover { background: var(--accent-sky-soft); border-color: var(--accent-sky); }
  .hint { margin: 2px 0 4px 12px; color: var(--ink-secondary); }
</style>
