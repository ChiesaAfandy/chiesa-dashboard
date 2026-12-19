<script lang="ts">
  // The capture bar on the Full page (Figma "capture bar"): it writes to the
  // page that is open, and searches at the same time. Under it, first where
  // Enter will put the line, then the matching lines (↓ to pick one, Enter
  // opens it highlighted).
  //   Day → that day's log · Month → the typed date or the month plan ·
  //   Future → the typed or next month · Someday → an idea · Routines → a routine
  // /t /f /s /r at the start send it to Today · Future · Someday · a Routine.
  import { pageCtx } from '../shell/context.svelte';
  import { run } from '../../state/commands.svelte';
  import type { SearchHit } from '../../core/search';
  import { shortDate } from '../../core/dates/time';
  import { vault } from '../../state/vault.svelte';

  let { page, date }: { page: string; date?: string } = $props();

  let text = $state('');
  let focused = $state(false);
  let input = $state<HTMLInputElement>();
  let hits = $state<SearchHit[]>([]);
  /** -1 = the "Enter adds it here" line; 0… = a search hit. */
  let picked = $state(-1);
  export function focus() {
    input?.focus();
  }

  const today = $derived(vault.today);
  // Where Enter puts it: the open Book page's module decides (null = nowhere).
  const route = $derived(pageCtx.routeCapture(text, { page, date }));

  $effect(() => {
    const query = text.trim().replace(/^\/[tfsr]\s*/, '');
    const wait = setTimeout(async () => {
      hits = query.length > 1 ? (await pageCtx.search(query)).slice(0, 6) : [];
      picked = -1;
    }, 150);
    return () => clearTimeout(wait);
  });

  const PAGE_NAME: Record<string, string> = { day: 'Day', month: 'Month', future: 'Future', someday: 'Someday', routines: 'Routines' };

  function onkeydown(event: KeyboardEvent) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const rows = hits.length + 1;
      picked = ((picked + 1 + (event.key === 'ArrowDown' ? 1 : rows - 1)) % rows) - 1;
    } else if (event.key === 'Enter' && picked >= 0 && hits[picked]) {
      pageCtx.openHit(hits[picked]);
      text = '';
      input?.blur();
    } else if (event.key === 'Enter' && route?.body) {
      void run(route.name, route.params);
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
  <input bind:this={input} bind:value={text} {onkeydown} onfocus={() => (focused = true)} onblur={() => setTimeout(() => (focused = false), 150)}
    placeholder="Search or capture…" aria-label="Search or capture" spellcheck="false" />
  <kbd>K</kbd>
</div>
{#if focused && text.trim()}
  <div class="preview" role="status">
    <p class="label">Enter adds it here</p>
    <p class="chip" class:dim={picked >= 0}>{route ? `→ ${route.where}` : 'Nothing on this page takes captured lines'}</p>
    <p class="note">On the {PAGE_NAME[page]} page the bar adds to {page === 'day' ? (date && date !== today ? shortDate(date) : 'today') : PAGE_NAME[page]}.  /t /f /s /r sends it elsewhere.</p>
    {#if hits.length}
      <p class="label found">Found in the journal · ↓ to pick, Enter opens</p>
      {#each hits as hit, i}
        <button class="hit" class:on={i === picked} onmousedown={(e) => { e.preventDefault(); pageCtx.openHit(hit); text = ''; }}>
          <span class="text">{hit.entry.text}</span><span class="where">{hit.group}</span>
        </button>
      {/each}
    {/if}
  </div>
{/if}

<style>
  .capture { position: relative; display: flex; align-items: center; gap: 10px; height: 54px; padding: 0 12px 0 20px; background: var(--surface-glass); border: 1px solid var(--line-default); border-radius: 27px; box-shadow: var(--shadow-card); }
  .capture:focus-within { border: 2px solid var(--accent-sky); }
  .plus { font: 300 24px/1 var(--font-title); color: var(--accent-sky); }
  input { flex: 1; height: 100%; border: none; background: none; outline: none; font: 500 15px var(--font-text); user-select: text; }
  input:focus-visible { box-shadow: none; }
  input::placeholder { color: var(--ink-secondary); }
  kbd { padding: 4px 10px; border-radius: 8px; background: var(--line-soft); font: 700 12px var(--font-text); color: var(--ink-secondary); }
  .preview { position: absolute; left: 0; top: 64px; width: 560px; z-index: 5; display: grid; gap: 8px; padding: 18px 20px; background: var(--bg-surface); border: 1px solid var(--line-soft); border-radius: 0 0 16px 16px; box-shadow: var(--shadow-pop); }
  .preview p { margin: 0; }
  .label { font: 600 12px var(--font-text); color: var(--ink-secondary); }
  .label.found { margin-top: 8px; padding-top: 10px; border-top: 1px solid var(--journal-divider); }
  .chip { justify-self: start; padding: 6px 12px; border-radius: 8px; background: var(--accent-sky-soft); font: 700 14px var(--font-text); color: var(--accent-sky-deep); }
  .chip.dim { opacity: 0.5; }
  .note { font: 500 12px var(--font-text); color: var(--ink-secondary); }
  .hit { display: flex; align-items: center; gap: 10px; height: 32px; padding: 0 10px; border: none; border-radius: 8px; background: none; cursor: pointer; text-align: left; font: 500 14px var(--font-text); color: var(--ink-primary); }
  .hit:hover, .hit.on { background: var(--accent-sky-soft); }
  .hit .text { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .hit .where { font-size: 12px; color: var(--ink-secondary); white-space: nowrap; }
</style>
