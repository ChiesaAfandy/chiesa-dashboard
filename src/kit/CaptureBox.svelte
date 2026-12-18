<script lang="ts">
  import { journalDate, showTime } from '../core/dates';
  import MarkIcon from '../ui/Mark.svelte';
  // The capture field (Figma "Capture · Panel"): the mark glyph, the line, the
  // tag it will get, the mark chips. One capture input (R5): the marks, their order
  // and names, the time chip and the tag work as on the add line. Tab changes the mark,
  // Enter saves, Esc closes. A chip under the field says where the line lands
  // ("→ Someday · an idea · Me"). Used by the Capture panel on Home and by
  // the small window that Ctrl+Alt+. opens over any app.
  import type { Mark } from '../core/model';
  import { parseDraft } from '../core/format/draft';
  import Tag from '../ui/Tag.svelte';

  let {
    where,
    onsave,
    onclose,
    initial = '',
    today = journalDate(new Date()),
  }: {
    /** Where this line would land ("Someday · an idea · Me"), or '' when nothing takes it. */
    where: (text: string, mark: Mark) => string | Promise<string>;
    onsave: (text: string, mark: Mark) => void;
    onclose: () => void;
    /** Text already typed (type to capture: the first letters typed on Home). */
    initial?: string;
    /** The journal day (it turns at the day clock's 04:00), for "tomorrow" and weekdays while typing. */
    today?: string;
  } = $props();

  const MARKS: Mark[] = ['task', 'event', 'note', 'mood']; // the add line's order

  let mark = $state<Mark>('task');
  // svelte-ignore state_referenced_locally
  let text = $state(initial);
  let input = $state<HTMLInputElement>();
  export function focus() {
    input?.focus();
  }
  $effect(() => {
    input?.focus();
    input?.setSelectionRange(input.value.length, input.value.length); // after what was already typed
  });

  let landing = $state('');
  $effect(() => {
    const typed = text;
    const asked = mark;
    if (!typed.trim()) return void (landing = '');
    void Promise.resolve(where(typed, asked)).then((found) => {
      if (typed === text && asked === mark) landing = found;
    });
  });
  // A time makes it an event, as on the add line ("tmr 15.00", "at 9"): the chip says so.
  const asEvent = $derived.by(() => {
    if (!text.trim() || mark === 'event') return null;
    const draft = parseDraft(mark, text, today);
    return draft.entry.mark === 'event' ? draft.entry.time : null;
  });
  const tag = $derived.by(() => {
    if (mark === 'mood') return undefined;
    return /(?:^|\s)#([\p{L}\p{N}_-]+)/u.exec(text)?.[1].toLowerCase() ?? 'me';
  });

  function onkeydown(event: KeyboardEvent) {
    if (event.key === 'Tab') {
      event.preventDefault();
      const step = event.shiftKey ? MARKS.length - 1 : 1;
      mark = MARKS[(MARKS.indexOf(mark) + step) % MARKS.length];
    } else if (event.key === 'Enter' && text.trim() && landing) {
      event.preventDefault();
      onsave(text, mark);
      text = '';
      mark = 'task';
    } else if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      onclose();
    }
  }
</script>

<div class="field" class:mood={mark === 'mood'}>
  <span class="glyph" aria-hidden="true"><MarkIcon {mark} size={15} /></span>
  <input bind:this={input} bind:value={text} {onkeydown} placeholder="a task, a thought, an idea…" aria-label="Capture a line" spellcheck="false" />
  {#if asEvent}<span class="time label-s"><MarkIcon mark="event" size={11} /> {showTime(asEvent)}</span>{/if}
  {#if tag}<Tag {tag} />{/if}
</div>
<div class="under">
  <div class="marks" role="radiogroup" aria-label="Mark">
    {#each MARKS as m}
      <button class:on={m === mark} role="radio" aria-checked={m === mark} tabindex="-1" onclick={() => { mark = m; input?.focus(); }}>
        <MarkIcon mark={m} size={12} />{m[0].toUpperCase() + m.slice(1)}
      </button>
    {/each}
  </div>
  {#if text.trim()}
    <span class="where label-s" class:none={!landing}>{landing ? `→ ${landing}` : 'Nothing takes captured lines (the Journal is off)'}</span>
  {/if}
</div>

<style>
  .field { display: flex; align-items: center; gap: 12px; height: 46px; padding: 0 14px 0 16px; border: 2px solid var(--accent-sky); border-radius: 12px; background: var(--bg-surface); }
  .glyph { width: 14px; text-align: center; font: 500 17px/1 var(--font-title); color: var(--ink-secondary); }
  .mood .glyph, .mood input { color: var(--journal-mood); }
  input { flex: 1; min-width: 0; height: 100%; border: none; outline: none; background: none; font: 500 16px var(--font-text); color: var(--ink-primary); user-select: text; }
  input:focus-visible { box-shadow: none; }
  input::placeholder { color: var(--ink-placeholder); }
  .under { display: flex; align-items: center; gap: 12px; margin-top: 10px; }
  .marks { display: flex; gap: 8px; }
  .marks button { display: flex; align-items: center; gap: 6px; color: var(--ink-secondary); height: 32px; padding: 0 12px; border: 1px solid var(--line-default); border-radius: 12px; background: var(--bg-surface); cursor: pointer; font: 500 12px var(--font-text); color: var(--ink-secondary); }
  .marks button.on { border-color: var(--accent-sky); background: var(--accent-sky-soft); color: var(--accent-sky-deep); }
  .time { display: flex; align-items: center; gap: 4px; padding: 3px 9px; border-radius: 8px; background: var(--accent-sky-soft); color: var(--accent-sky-deep); font-weight: 700; white-space: nowrap; }
  .where { margin-left: auto; padding: 3px 10px; border-radius: 8px; background: var(--accent-sky-soft); color: var(--accent-sky-deep); font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .where.none { background: none; color: var(--ink-secondary); font-weight: 600; }
</style>
