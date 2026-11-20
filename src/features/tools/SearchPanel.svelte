<script lang="ts">
  import ListRow from '../../ui/ListRow.svelte';
  import { toggleHidden } from '../../state/fade.svelte';
  import Icon from '../../ui/Icon.svelte';
  // Search (Figma "Search · Panel", "· typing", "· no results"). Before typing:
  // Recent (what you opened from here lately) and Quick actions. While typing:
  // hits grouped by page, ↑ ↓ to pick, Enter acts on the highlighted row: opens a hit in the Full page with
  // the line highlighted. The last row logs the typed text to today. With no
  // hits, the rows "Log to today" and "Keep as an idea in Someday" are there to pick (Enter never saves anything you can't see).
  import type { PageProps } from '../../core/modules';
  import { grouped, type SearchHit } from '../../core/search';
  import ToolPanel from '../../ui/ToolPanel.svelte';

  let { ctx }: PageProps = $props();

  let text = $state('');
  let archived = $state(false);
  let hits = $state<SearchHit[]>([]);
  let searched = $state('');
  let picked = $state(0);
  let input = $state<HTMLInputElement>();
  $effect(() => input?.focus());

  // Search again when the text, the archive switch or the files change.
  // A short pause after typing keeps it light on big journals.
  $effect(() => {
    const query = text.trim();
    const withArchive = archived;
    void ctx.version;
    const wait = setTimeout(async () => {
      hits = query ? await ctx.search(query, { archived: withArchive }) : [];
      searched = query;
      picked = 0;
    }, 120);
    return () => clearTimeout(wait);
  });

  const groups = $derived(grouped(hits));
  // The rows you can pick: every hit, then "Log … to today".
  // Typed text that is not found can be kept: the modules say where (the
  // Journal: today's log, or Someday). Without one, nothing is offered.
  const routeTo = (to: 'today' | 'someday') => ctx.routeCapture(text.trim(), { page: to === 'today' ? 'day' : 'someday' });
  const canLog = $derived(!!text.trim() && !!routeTo('today'));
  const canKeep = $derived(!!text.trim() && !!routeTo('someday'));
  // The typed-text rows after the hits: what Enter does is always the highlighted row (no hidden saves).
  const typedRows = $derived([...(canLog ? (['today'] as const) : []), ...(canKeep ? (['someday'] as const) : [])]);
  const count = $derived(hits.length + typedRows.length);

  // Recent: kept in this browser only (a convenience, not journal data).
  type Recent = { label: string; page: string; hit: SearchHit };
  function recent(): Recent[] {
    try {
      return JSON.parse(localStorage.getItem('searchRecent') ?? '[]');
    } catch {
      return [];
    }
  }
  function remember(hit: SearchHit) {
    try {
      const list = [{ label: hit.entry.text, page: hit.group.split(' · ')[0], hit }, ...recent().filter((r) => r.label !== hit.entry.text)];
      localStorage.setItem('searchRecent', JSON.stringify(list.slice(0, 3)));
    } catch {
      // Recent is only a convenience.
    }
  }

  /** Enter or a click: the small sheet; Shift+Enter or Shift+click: the full page (flow review S2). */
  function open(hit: SearchHit, full = false) {
    remember(hit);
    ctx.openHit(hit, full);
  }
  function logIt(to: 'today' | 'someday') {
    const route = routeTo(to);
    if (!route?.body) return;
    void ctx.run(route.name, route.params);
    ctx.close();
  }

  function onkeydown(event: KeyboardEvent) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (count) picked = (picked + (event.key === 'ArrowDown' ? 1 : count - 1)) % count;
    } else if (event.key === 'Enter') {
      event.preventDefault();
      if (!text.trim()) return;
      if (picked < hits.length) open(hits[picked], event.shiftKey);
      else if (typedRows[picked - hits.length]) logIt(typedRows[picked - hits.length]);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      ctx.close();
    }
  }

  const markOf = (hit: SearchHit) => (hit.entry.state === 'moved' || hit.entry.state === 'scheduled' ? 'moved' : hit.entry.state === 'done' ? 'done' : hit.entry.mark);
  const indexOf = (hit: SearchHit) => hits.indexOf(hit);
  const resultsNote = $derived(text.trim() ? `${hits.length} ${hits.length === 1 ? 'result' : 'results'}` : 'Ctrl+K');
</script>

<ToolPanel icon="search" title="Search" note={resultsNote} place="left: var(--zone-centre-left); bottom: calc(100% - var(--zone-centre-bottom)); width: var(--zone-centre-width); height: 416px" onclose={() => ctx.close()}>
  <div class="field">
    <Icon name="magnifying-glass" size={18} />
    <input data-throwaway bind:this={input} bind:value={text} {onkeydown} placeholder="Search, or type something to log it…" aria-label="Search" spellcheck="false" />
    <label class="archived label-s"><input type="checkbox" bind:checked={archived} /> show archived</label>
  </div>

  <div class="body">
    {#if !text.trim()}
      <div class="start">
        <div>
          <p class="head label-s">Recent</p>
          {#each recent() as r}
            <ListRow icon="arrow-counter-clockwise" text={r.label} meta={r.page} onclick={() => open(r.hit)} />
          {:else}
            <p class="empty label-s">What you open from Search shows up here.</p>
          {/each}
        </div>
        <div>
          <p class="head label-s">Quick</p>
          <ListRow icon="plus" tone="accent" text="Capture a thought" meta="Ctrl+Alt+." onclick={() => ctx.open('tools', 'capture')} />
          {#if ctx.has('journal', 'day')}<ListRow icon="moon-stars" tone="ritual" text="Close the day" onclick={() => ctx.ritual('closeDay', { date: ctx.today })} />{/if}
          <!-- One word, one action (compass §11 rule 11): Hide hides; overlay mode has its own name. -->
          <ListRow icon="eye-slash" text="Hide the dashboard" meta="Ctrl+Alt+H" onclick={() => { ctx.close(); void toggleHidden(); }} />
          {#if ctx.has('focus', 'focus')}<ListRow icon="timer" text="Focus" onclick={() => { ctx.close(); ctx.ask('focusCard')?.show(); }} />{/if}
          <ListRow icon="gear-six" text="Settings" onclick={() => ctx.open('tools', 'settings')} />
        </div>
      </div>
      <p class="foot label-s">Type to find anything in the journal. Enter on plain text logs it to today. Places (Month, Future…) live in the Book.</p>
    {:else}
      {#if searched === text.trim() && !hits.length}<p class="title none-title">Nothing matches “{text.trim()}”</p>{/if}
      <div class="results" role="listbox" aria-label="Results">
        {#each groups as group}
          <p class="head label-s">{group.group}</p>
          {#each group.hits as hit}
            <ListRow role="option" selected={indexOf(hit) === picked} muted={hit.archived || hit.entry.state === 'done' || hit.entry.state === 'moved'}
              mark={markOf(hit)} tone={hit.entry.mark === 'mood' ? 'mood' : undefined} text={hit.entry.text} tag={hit.entry.tag}
              meta={indexOf(hit) === picked && !hit.archived ? 'open ›' : hit.note}
              onmouseenter={() => (picked = indexOf(hit))} onclick={(e?: MouseEvent) => open(hit, !!e?.shiftKey)} />
          {/each}
        {/each}
        {#if typedRows.length}
        <p class="head label-s">Typed text</p>
        {#each typedRows as to, i}
          <ListRow selected={picked === hits.length + i} icon={to === 'today' ? 'plus' : undefined} mark={to === 'today' ? undefined : 'task'} tone="accent"
            text={to === 'today' ? `Log “${text.trim()}” to today` : `Keep “${text.trim()}” as an idea in Someday`} meta={picked === hits.length + i ? 'Enter' : undefined}
            onmouseenter={() => (picked = hits.length + i)} onclick={() => logIt(to)} />
        {/each}
        {/if}
      </div>
    {/if}
  </div>
  <p class="keys label-s">↑ ↓ pick · Enter opens · Shift+Enter full page · Esc closes</p>
</ToolPanel>

<style>
  .field { flex: none; display: flex; align-items: center; gap: 12px; height: 46px; padding: 0 14px 0 16px; border: 2px solid var(--accent-sky); border-radius: 12px; background: var(--bg-surface); }
  .field > :global(svg) { font-size: 18px; color: var(--accent-sky-deep); }
  .field > input { flex: 1; min-width: 0; height: 100%; border: none; outline: none; background: none; font: 500 16px var(--font-text); color: var(--ink-primary); user-select: text; }
  .field > input:focus-visible { box-shadow: none; }
  .archived { display: flex; align-items: center; gap: 4px; color: var(--ink-secondary); white-space: nowrap; cursor: pointer; }
  .body { flex: 1; min-height: 0; overflow: auto; margin: 10px -8px 0; padding: 0 8px; }
  .start { display: grid; grid-template-columns: 1fr 1fr; gap: 28px; }
  .head { margin: 12px 12px 4px; color: var(--ink-secondary); }
  .empty { margin: 6px 12px; color: var(--ink-placeholder); }
  .foot { margin: 16px 0 0; padding-top: 12px; border-top: 1px solid var(--journal-divider); color: var(--ink-secondary); }
  .none-title { margin: var(--space-3) 0 var(--space-1); font: 700 15px var(--font-text); color: var(--ink-primary); }
  .keys { flex: none; margin: 6px 0 -8px; text-align: right; color: var(--ink-secondary); }
</style>
