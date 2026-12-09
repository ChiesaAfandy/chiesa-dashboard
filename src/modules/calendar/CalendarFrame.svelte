<script lang="ts">
  import Icon from '../../ui/Icon.svelte';
  import Tabs from '../../ui/Tabs.svelte';
  import CloseButton from '../../ui/CloseButton.svelte';
  // The Calendar's panel (level 2, Figma 119/122): glass, 840 × 834, over the
  // half of Home its widget is on (Settings → Home layout). Top row: the level
  // control (‹ Smaller ◆◆◇ Full page ›) and Close. Then the title, ‹ Today ›
  // and the Month · Week · Agenda · Activity tabs.
  import type { Snippet } from 'svelte';
  import type { PageContext } from '../../core/modules';
  import LevelBar from '../../ui/LevelBar.svelte';
  import CalendarChips from './outside/CalendarChips.svelte';

  let {
    ctx,
    view,
    title,
    date,
    nav,
    children,
  }: {
    ctx: PageContext;
    view: 'month' | 'week' | 'agenda' | 'activity';
    title: string;
    /** The date the view is on; the tabs keep it when switching. */
    date: string;
    nav?: { back: () => void; today: () => void; next: () => void; atToday: boolean };
    children: Snippet;
  } = $props();

  const VIEWS = [
    { id: 'month', name: 'Month' },
    { id: 'week', name: 'Week' },
    { id: 'agenda', name: 'Agenda' },
    { id: 'activity', name: 'Activity' },
  ] as const;
  const side = $derived(ctx.sideOf('calendar'));
</script>

<section class="calendar" class:right={side === 'right'} data-hit aria-label="Calendar · {view}" style:view-transition-name="level-calendar">
  <div class="top">
    <LevelBar {ctx} level={2} module="calendar" />
    {#if view !== 'activity'}<span class="chips"><CalendarChips /></span>{/if}
    <CloseButton {ctx} module="calendar" onclick={() => ctx.close('calendar')} />
  </div>
  <header>
    <span class="icon" aria-hidden="true"></span>
    <h2>{title}</h2>
    {#if nav}
      <span class="navs">
        <button class="btn small" onclick={nav.back} aria-label="Before"><Icon name="caret-left" size={13} weight="bold" /></button>
        <button class="btn small" disabled={nav.atToday} onclick={nav.today}>Today</button>
        <button class="btn small" onclick={nav.next} aria-label="After"><Icon name="caret-right" size={13} weight="bold" /></button>
      </span>
    {:else}
      <span class="navs ghost" aria-hidden="true"><span class="btn small"><Icon name="caret-left" size={13} weight="bold" /></span><span class="btn small">Today</span><span class="btn small"><Icon name="caret-right" size={13} weight="bold" /></span></span>
    {/if}
    <Tabs label="Calendar views" items={VIEWS} value={view} onselect={(id) => ctx.open('calendar', id, date)} />
  </header>
  <div class="body">{@render children()}</div>
</section>

<style>
  .calendar {
    position: absolute;
    left: var(--zone-edge);
    top: var(--zone-top);
    width: var(--zone-panel-max-width);
    height: var(--zone-panel-height);
    display: flex;
    flex-direction: column;
    padding: 0 24px;
    background: var(--surface-glass);
    border: 1px solid var(--line-default);
    border-radius: var(--radius-glass);
    box-shadow: var(--shadow-panel);
    animation: rise var(--motion-base) ease-out;
  }
  .calendar.right { left: auto; right: var(--zone-edge); }
  .top { flex: none; display: flex; align-items: center; justify-content: space-between; height: 56px; border-bottom: 1px solid var(--journal-divider); }
  header { flex: none; display: flex; align-items: center; gap: 4px; height: 56px; }
  .chips { margin-left: auto; margin-right: 12px; }
  .navs { flex: none; display: flex; gap: 4px; margin: 0 12px 0 14px; }
  .icon { width: 14px; height: 14px; margin: 0 8px 0 4px; transform: rotate(45deg); border: 1.5px solid var(--ink-primary); border-radius: 2px; }
  /* ‹ Today › and the tabs are anchored to the right and the title takes the rest (report 9 Dec 09.47):
     stepping months or weeks never moves the arrows under the mouse; a view without them keeps their room. */
  h2 { flex: 1; min-width: 0; margin: 0; overflow: hidden; text-overflow: ellipsis; font: 500 21px/1 var(--font-title); white-space: nowrap; }
  .ghost { visibility: hidden; }
  .grow { flex: 1; }
  .body { flex: 1; min-height: 0; position: relative; }
  @keyframes rise { from { opacity: 0; transform: translateY(8px); } }
</style>
