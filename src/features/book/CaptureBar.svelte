<script lang="ts">
  // The capture bar on the Full page (Figma "capture bar"): it writes to the
  // page that is open. A preview under it says where Enter will put the line.
  //   Day → that day's log · Month → the typed date or the month plan ·
  //   Future → the typed or next month · Someday → an idea · Routines → a routine
  // /t /f /s /r at the start send it to Today · Future · Someday · a Routine.
  // (Searching from this bar arrives with Search in Phase 4.)
  import { run } from '../../boot.svelte';
  import { parseDraft } from '../../core/format/draft';
  import { monthPlace } from '../../core/places';
  import { monthName, nextMonth, shortDate } from '../../core/rules/time';
  import { journal } from '../../state/journal.svelte';

  let { page, date }: { page: string; date?: string } = $props();

  let text = $state('');
  let focused = $state(false);
  let input = $state<HTMLInputElement>();
  export function focus() {
    input?.focus();
  }

  const today = $derived(journal.today);
  const PREFIX: Record<string, string> = { '/t': 'day', '/f': 'future', '/s': 'someday', '/r': 'routines' };

  /** Where Enter puts the line, and how the preview says it. */
  const plan = $derived.by(() => {
    const prefix = /^\/[tfsr](\s|$)/.exec(text)?.[0].trim();
    const to = prefix ? PREFIX[prefix] : page;
    const body = prefix ? text.slice(prefix.length).trim() : text.trim();
    const onDay = prefix === '/t' ? today : (date ?? today);
    const draft = parseDraft('task', body, today, { months: to === 'future' || to === 'month', ignoreDate: to === 'someday' || to === 'routines' });
    const tag = draft.entry.tag ? draft.entry.tag[0].toUpperCase() + draft.entry.tag.slice(1) : '';
    const kind = draft.entry.mark === 'event' ? `event · ${draft.entry.time}` : 'task';
    let where = '';
    let params: { name: string; params: object } = { name: 'entry.add', params: {} };
    if (to === 'routines') {
      where = 'a new routine · every day';
      params = { name: 'routine.add', params: { text: body, rhythm: 'daily' } };
    } else if (to === 'someday') {
      where = `Someday · an idea · ${tag}`;
      params = { name: 'entry.add', params: { date: 'someday', mark: 'task', text: body } };
    } else if (to === 'future') {
      const month = draft.date ? null : (draft.month ?? nextMonth(today));
      where = draft.date ? `${shortDate(draft.date)} · ${kind} · ${tag}` : `Future · ${monthName(month!, today)} · ${tag}`;
      params = { name: 'entry.add', params: { date: 'future', mark: 'task', text: body } };
    } else if (to === 'month') {
      const month = (date ?? today).slice(0, 7);
      where = draft.date ? `${shortDate(draft.date)} · ${kind} · ${tag}` : `${monthName(month, today)} · also this month · ${tag}`;
      params = { name: 'entry.add', params: { date: monthPlace(month), mark: 'task', text: body } };
    } else {
      const day = draft.date ?? onDay;
      where = `${day === today ? "Today's log" : `${shortDate(day)} log`} · ${kind} · ${tag}`;
      params = { name: 'entry.add', params: { date: onDay, mark: 'task', text: body } };
    }
    return { where, body, ...params };
  });

  const PAGE_NAME: Record<string, string> = { day: 'Day', month: 'Month', future: 'Future', someday: 'Someday', routines: 'Routines' };

  function onkeydown(event: KeyboardEvent) {
    if (event.key === 'Enter' && plan.body) {
      void run(plan.name, plan.params);
      text = '';
    } else if (event.key === 'Escape') {
      event.stopPropagation();
      text = '';
      input?.blur();
    }
  }
</script>

<div class="capture" class:open={focused && text}>
  <span class="plus" aria-hidden="true">+</span>
  <input bind:this={input} bind:value={text} {onkeydown} onfocus={() => (focused = true)} onblur={() => (focused = false)}
    placeholder="Search or capture…   type to find · Enter to log it" aria-label="Capture" />
  <kbd>K</kbd>
</div>
{#if focused && text.trim()}
  <div class="preview" role="status">
    <p class="label">Enter adds it here</p>
    <p class="chip">→ {plan.where}</p>
    <p class="note">On the {PAGE_NAME[page]} page the bar adds to {page === 'day' ? (date && date !== today ? shortDate(date) : 'today') : PAGE_NAME[page]}.</p>
    <p class="note">/t Today · /f Future · /s Someday · /r Routine  sends it somewhere else</p>
  </div>
{/if}

<style>
  .capture { position: relative; display: flex; align-items: center; gap: 10px; height: 54px; padding: 0 12px 0 20px; background: rgb(255 255 255 / 0.94); border: 1px solid var(--line-default); border-radius: 27px; box-shadow: var(--shadow-card); }
  .capture:focus-within { border: 2px solid var(--accent-sky); }
  .plus { font: 300 24px/1 var(--font-title); color: var(--accent-sky); }
  input { flex: 1; height: 100%; border: none; background: none; outline: none; font: 500 15px var(--font-text); user-select: text; }
  input:focus-visible { box-shadow: none; }
  input::placeholder { color: var(--ink-secondary); }
  kbd { padding: 4px 10px; border-radius: 8px; background: var(--line-soft); font: 700 12px var(--font-text); color: var(--ink-secondary); }
  .preview { position: absolute; left: 0; top: 64px; width: 560px; z-index: 5; display: grid; gap: 8px; padding: 18px 20px; background: var(--bg-surface); border: 1px solid var(--line-soft); border-radius: 0 0 16px 16px; box-shadow: var(--shadow-pop); }
  .preview p { margin: 0; }
  .label { font: 600 12px var(--font-text); color: var(--ink-secondary); }
  .chip { justify-self: start; padding: 6px 12px; border-radius: 8px; background: var(--accent-sky-soft); font: 700 14px var(--font-text); color: var(--accent-sky-deep); }
  .note { font: 500 12px var(--font-text); color: var(--ink-secondary); white-space: pre; }
</style>
