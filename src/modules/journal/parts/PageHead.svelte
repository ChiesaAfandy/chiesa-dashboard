<script lang="ts">
  import Ribbon from './Ribbon.svelte';
  import type { PageContext } from '../../../core/modules';
  import LevelBar from '../../../ui/LevelBar.svelte';
  // The top of every journal page in the Panel (Figma "Panel · Journal"):
  // the dark page ribbon ("◇ Today"), the level diamonds with "Open full
  // page ›", the heading and its meta line. Away from "home" (another day,
  // another month) the ‹ before · home · after › chips show under the meta,
  // with a note that adding writes to that page.
  let {
    ctx,
    tag,
    title,
    meta = '',
    intention = '',
    nav,
    note = '',
    onfull,
  }: {
    /** For the level control (‹ Peek ◆◆◇ Full page ›). */
    ctx?: PageContext;
    tag: string;
    title: string;
    meta?: string;
    intention?: string;
    nav?: { back: () => void; home: () => void; next: () => void; backLabel: string; homeLabel: string; nextLabel: string; atHome: boolean };
    /** A sky banner under the heading ("Looking back. Adding a line here writes to that day."). */
    note?: string;
    /** "Open full page ›": opens this page in the Book. */
    onfull?: () => void;
  } = $props();
</script>

<div class="top">
  <Ribbon label={tag} />
  {#if ctx}
    <span class="levelbar"><LevelBar {ctx} level={2} module="journal" /></span>
  {:else}
    <span class="level" aria-label="Level 2 of 3"><i class="on"></i><i class="on"></i><i></i></span>
    <button class="grow" onclick={onfull} disabled={!onfull}>Open full page ›</button>
  {/if}
</div>

<div class="heading">
  <h1 class="title-l">{title}</h1>
  {#if meta}<p class="meta">{meta}</p>{/if}
  {#if intention}<p class="intention">{intention}</p>{/if}
  {#if nav && !nav.atHome}
    <nav class="walk" aria-label="Before and after">
      <button onclick={nav.back}>‹ {nav.backLabel}</button>
      <button onclick={nav.home}>{nav.homeLabel}</button>
      <button onclick={nav.next}>{nav.nextLabel} ›</button>
    </nav>
  {/if}
</div>
{#if note}<p class="note">{note}</p>{/if}

<style>
  .top { display: flex; align-items: center; gap: 8px; height: 46px; }
  .levelbar { margin-left: auto; }
  .level { margin-left: auto; display: flex; gap: 4px; margin-right: 6px; }
  .level i { width: 7px; height: 7px; transform: rotate(45deg); border: 1px solid var(--line-default); background: var(--bg-surface); border-radius: 1px; }
  .level i.on { background: var(--accent-sky); border-color: var(--accent-sky); }
  .grow {
    display: inline-flex;
    align-items: center;
    height: 30px;
    padding: 0 14px;
    border: 1px solid rgb(51 185 238 / 0.6);
    border-radius: 15px;
    background: var(--accent-sky-soft);
    font: 600 12px/1 var(--font-text);
    color: var(--accent-sky-deep);
    cursor: pointer;
  }
  .grow:hover:not(:disabled) { background: var(--bg-surface); }
  .grow:disabled { cursor: default; opacity: 0.6; }
  .heading { display: grid; gap: 2px; }
  h1 { margin: 0; }
  .meta { margin: 0; font: 600 13px/1.3 var(--font-text); color: var(--ink-secondary); }
  .intention { margin: 4px 0 0; font: 400 20px/1.3 var(--font-hand); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .walk { display: flex; gap: 4px; margin-top: 6px; }
  .walk button {
    height: 26px;
    padding: 0 10px;
    border: 1px solid var(--line-default);
    border-radius: var(--radius-row);
    background: var(--bg-surface);
    cursor: pointer;
    font: 700 12px/1 var(--font-text);
    color: var(--ink-primary);
  }
  .walk button:hover { background: var(--accent-sky-soft); border-color: var(--accent-sky); }
  .note { margin: 0; padding: 7px 12px; border-radius: var(--radius-row); background: var(--accent-sky-soft); font: 700 12px/1.3 var(--font-text); color: var(--accent-sky-deep); }
</style>
