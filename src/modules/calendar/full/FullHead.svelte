<script lang="ts">
  import Tabs from '../../../ui/Tabs.svelte';
  // The Calendar's full page header (Figma 120/125/126): the big title, a line
  // under it, one tab bar (every page has a full page), ‹ Today ›.
  import type { PageContext } from '../../../core/modules';

  let {
    ctx,
    title,
    faint = '',
    sub,
    active,
    date,
    nav,
  }: {
    ctx: PageContext;
    /** "November", "16 – 22 November", "Agenda". */
    title: string;
    /** After it, in grey: "2026", "from today". */
    faint?: string;
    sub: string;
    active: 'month' | 'week' | 'agenda' | 'activity';
    /** The date the tabs keep when switching. */
    date: string;
    /** ‹ Today ›; missing on Agenda (it always starts today). */
    nav?: { back: () => void; today: () => void; next: () => void; atToday: boolean };
  } = $props();

  const TABS = [
    { id: 'month', name: 'Month' },
    { id: 'week', name: 'Week' },
    { id: 'agenda', name: 'Agenda' },
    { id: 'activity', name: 'Activity' },
  ];
</script>

<header class="head" data-hit>
  <div class="title">
    <h1>{title} {#if faint}<span>{faint}</span>{/if}</h1>
    <p>{sub}</p>
  </div>
  <div class="tabs"><Tabs label="Calendar pages" size="large" items={TABS} value={active} onselect={(id) => ctx.openFull(id, date, undefined, 'calendar')} /></div>
  {#if nav}
    <div class="nav">
      <button onclick={nav.back} aria-label="Before">‹</button>
      <button class="wide" disabled={nav.atToday} onclick={nav.today}>Today</button>
      <button onclick={nav.next} aria-label="After">›</button>
    </div>
  {/if}
</header>

<style>
  .head { position: absolute; left: 72px; top: 96px; right: 72px; display: flex; align-items: flex-start; gap: 24px; }
  .title { min-width: 440px; }
  h1 { margin: 0; font: 300 60px/1.1 var(--font-title); color: var(--ink-primary); white-space: nowrap; }
  h1 span { color: var(--ink-placeholder); }
  p { margin: 4px 2px 0; font: 500 14px var(--font-text); color: var(--ink-secondary); }
  .tabs { margin-top: 22px; }
  .nav { display: flex; gap: 4px; margin-top: 29px; }
  .nav button { width: 30px; height: 30px; border: 1px solid var(--line-default); border-radius: 15px; background: var(--bg-surface); cursor: pointer; font: 600 15px var(--font-text); color: var(--ink-primary); }
  .nav button.wide { width: 60px; font-size: 12px; }
  .nav button:disabled { color: var(--ink-placeholder); cursor: default; }
</style>
