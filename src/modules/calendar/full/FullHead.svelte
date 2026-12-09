<script lang="ts">
  import Icon from '../../../ui/Icon.svelte';
  import Tabs from '../../../ui/Tabs.svelte';
  import CalendarChips from '../outside/CalendarChips.svelte';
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

<!-- The controls are anchored to the right edge and the title takes the rest (report 9 Dec 09.45,
     the way Google Calendar does it): the calendars, ‹ Today › and the tabs are in the same place on
     every page and every month, so switching or stepping never moves them under the mouse. A page
     without ‹ Today ›, or without calendars, keeps their room. -->
<header class="head" data-hit>
  <div class="title">
    <h1>{title} {#if faint}<span>{faint}</span>{/if}</h1>
    <p>{sub}</p>
  </div>
  <div class="chips" class:ghost={active === 'activity'} aria-hidden={active === 'activity' ? 'true' : undefined}><CalendarChips large /></div>
  {#if nav}
    <div class="nav">
      <button class="btn" onclick={nav.back} aria-label="Before"><Icon name="caret-left" size={14} weight="bold" /></button>
      <button class="btn" disabled={nav.atToday} onclick={nav.today}>Today</button>
      <button class="btn" onclick={nav.next} aria-label="After"><Icon name="caret-right" size={14} weight="bold" /></button>
    </div>
  {:else}
    <div class="nav ghost" aria-hidden="true"><span class="btn"><Icon name="caret-left" size={14} weight="bold" /></span><span class="btn">Today</span><span class="btn"><Icon name="caret-right" size={14} weight="bold" /></span></div>
  {/if}
  <div class="tabs"><Tabs label="Calendar pages" size="large" items={TABS} value={active} onselect={(id) => ctx.openFull(id, date, undefined, 'calendar')} /></div>
</header>

<style>
  .head { position: absolute; left: 72px; top: 96px; right: 72px; display: flex; align-items: flex-start; gap: 24px; }
  .title { flex: 1; min-width: 0; }
  /* Clipped sideways only (for the …), so g, y and p stay whole: overflow: hidden cut them at 1.1 (9 Dec). */
  h1 { margin: 0; overflow-x: clip; overflow-y: visible; text-overflow: ellipsis; font: 300 60px/1.1 var(--font-title); color: var(--ink-primary); white-space: nowrap; }
  h1 span { color: var(--ink-placeholder); }
  p { margin: 4px 2px 0; font: 500 14px var(--font-text); color: var(--ink-secondary); }
  .tabs { flex: none; margin-top: 22px; }
  .nav { flex: none; display: flex; gap: 4px; margin-top: 29px; }
  .chips { flex: none; margin-top: 29px; }
  .ghost { visibility: hidden; }
</style>
