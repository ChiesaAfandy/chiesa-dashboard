<script lang="ts">
  // The top of every journal page in the Panel: the page tag, level dots,
  // the heading with its meta line, an optional handwritten intention, and
  // ‹ · › to walk to the page before or after.
  let {
    tag,
    tone = 'now',
    title,
    meta = '',
    intention = '',
    nav,
  }: {
    tag: string;
    /** now = sky (today, this month) · past = paper · later = soft sky. */
    tone?: 'now' | 'past' | 'later';
    title: string;
    meta?: string;
    intention?: string;
    nav?: { back: () => void; home: () => void; next: () => void; homeLabel: string; atHome: boolean; backTitle?: string; nextTitle?: string };
  } = $props();
</script>

<div class="top">
  <span class="tag label-m {tone}">{tag}</span>
  <span class="dots" aria-label="Level 2 of 3">●●○</span>
  <span class="full label-s" title="The Full page arrives in Phase 5">Open full page ›</span>
</div>

<div class="heading">
  <div class="words">
    <h1 class="title-l">{title}</h1>
    {#if meta}<p class="meta label-s">{meta}</p>{/if}
    {#if intention}<p class="intention">{intention}</p>{/if}
  </div>
  {#if nav}
    <nav class="walk" aria-label="Before and after">
      <button onclick={nav.back} title={nav.backTitle} aria-label="Before">‹</button>
      <button class="home label-m" disabled={nav.atHome} onclick={nav.home}>{nav.homeLabel}</button>
      <button onclick={nav.next} title={nav.nextTitle} aria-label="After">›</button>
    </nav>
  {/if}
</div>

<style>
  .top { display: flex; align-items: center; gap: 12px; }
  .tag { padding: 3px 12px; color: var(--ink-on-fill); background: var(--accent-sky); border-radius: var(--radius-chip); }
  .tag.past { color: var(--ink-primary); background: var(--journal-divider); }
  .tag.later { color: var(--accent-sky-deep); background: var(--accent-sky-soft); }
  .dots { color: var(--accent-sky); letter-spacing: 2px; font-size: 11px; }
  .full { margin-left: auto; color: var(--ink-placeholder); }
  .heading { display: flex; justify-content: space-between; gap: 16px; }
  .words { min-width: 0; }
  h1 { margin: 0; }
  .meta { margin: 2px 0 0; color: var(--ink-secondary); }
  .intention { margin: 4px 0 0; font: 400 20px/1.3 var(--font-hand); color: var(--ink-primary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .walk { display: flex; align-items: center; gap: 4px; align-self: flex-start; flex: none; }
  .walk button {
    height: 30px;
    min-width: 30px;
    padding: 0 10px;
    border: 1px solid var(--line-default);
    border-radius: 15px;
    background: var(--bg-surface);
    cursor: pointer;
    font: 600 16px/1 var(--font-text);
  }
  .walk .home { font-size: 13px; }
  .walk button:hover:not(:disabled) { background: var(--accent-sky-soft); border-color: var(--accent-sky); }
  .walk button:disabled { color: var(--ink-placeholder); cursor: default; }
</style>
