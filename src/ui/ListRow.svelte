<script lang="ts">
  // The one list row (audit R4c 6; Material/Fluent list item anatomy):
  //   lead (a journal mark or an icon) · time chip · text · meta · tag · trailing
  // Three densities, the same parts in every list: book (40 px, the Book's pages),
  // sheet (32 px, sheets and panels), compact (28 px, cards and pickers).
  // A row with `onclick` is a button (hover, focus ring, pressed); without, plain text.
  // The journal's own lines (tick the mark, hover actions) are parts/Row.svelte,
  // drawn to the same measures.
  import type { Snippet } from 'svelte';
  import { showTime } from '../core/rules/showtime.svelte';
  import Icon from './Icon.svelte';
  import Mark from './Mark.svelte';
  import Tag from './Tag.svelte';

  let {
    mark,
    icon,
    time,
    todo = false,
    text,
    meta,
    tag,
    tone,
    density = 'sheet',
    selected = false,
    muted = false,
    outline,
    title,
    role,
    onclick,
    onmouseenter,
    lead,
    trailing,
  }: {
    /** A journal mark: task · done · event · note · mood · moved · cancelled · focus. */
    mark?: string;
    /** Or a Phosphor icon. */
    icon?: string;
    /** "14.05": shown in the time format of Settings. */
    time?: string;
    /** No time: a quiet "to do" in the time column (Calendar). */
    todo?: boolean;
    text: string;
    meta?: string;
    tag?: string;
    /** ritual = purple; mood = the mood colour; accent = sky. */
    tone?: 'ritual' | 'mood' | 'accent';
    density?: 'book' | 'read' | 'sheet' | 'compact';
    selected?: boolean;
    muted?: boolean;
    /** An outside calendar's colour (R12 D10): the time chip outlined instead of filled, so it never reads as a journal line. */
    outline?: string;
    title?: string;
    role?: string;
    onclick?: (event?: MouseEvent) => void;
    onmouseenter?: () => void;
    /** Instead of mark/icon: anything (the Calendar's date diamond and day name). */
    lead?: Snippet;
    trailing?: Snippet;
  } = $props();
</script>

<svelte:element this={onclick ? 'button' : 'div'} class="list-row {density} {tone ?? ''}" class:selected class:muted class:outline={!!outline} style:--c={outline} class:clickable={!!onclick}
  {title} {role} aria-selected={role === 'option' ? selected : undefined} {onclick} {onmouseenter}>
  {#if lead}<span class="lead wide">{@render lead()}</span>{:else if mark || icon}<span class="lead">{#if mark}<Mark {mark} size={density === 'book' ? 15 : 13} />{:else}<Icon name={icon!} size={density === 'book' ? 18 : 15} />{/if}</span>{/if}
  {#if time}<span class="time">{showTime(time)}</span>{:else if todo}<span class="todo">to do</span>{/if}
  <span class="text">{text}</span>
  {#if meta}<span class="meta">{meta}</span>{/if}
  {#if tag}<Tag {tag} faint={muted} />{/if}
  {@render trailing?.()}
</svelte:element>

<style>
  .list-row { display: flex; align-items: center; gap: 10px; width: 100%; padding: 0 8px; border: none; border-radius: var(--radius-row); background: none; text-align: left; color: var(--text-strong); font: 500 14px/1.3 var(--font-text); }
  .book { min-height: 40px; font-size: 19px; gap: 12px; }
  .sheet { min-height: 32px; }
  /* read (1.9.0): lines you read from a distance (the Calendar's day and Agenda): 16 px, 36 px rows. */
  .read { min-height: 36px; font-size: var(--type-read); }
  .read .time, .read .todo { min-width: 66px; font-size: var(--type-scan); }
  .read .meta { font-size: var(--type-label); }
  .compact { min-height: 28px; font-size: 13px; }
  .clickable { cursor: pointer; transition: background var(--motion-fast); }
  .clickable:hover, .selected { background: var(--action-soft); }
  .clickable:active { background: color-mix(in srgb, var(--action) 18%, var(--action-soft)); }
  .clickable:focus-visible { outline: none; box-shadow: var(--focus-ring); }
  .lead { flex: none; width: 20px; display: grid; place-items: center; color: var(--text-muted); }
  .book .lead { width: 28px; }
  .lead.wide { width: auto; display: flex; align-items: center; gap: 8px; color: var(--text-strong); }
  .time { flex: none; min-width: 44px; padding: 2px 6px; white-space: nowrap; text-align: center; border-radius: var(--radius-chip); background: var(--accent-sky-soft); color: var(--accent-sky-deep); font: 700 12px/1.3 var(--font-text); }
  .todo { flex: none; min-width: 44px; text-align: center; color: var(--text-muted); font: 600 12px var(--font-text); }
  .text { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .meta { flex: none; white-space: nowrap; color: var(--text-muted); font: 600 12px var(--font-text); }
  .muted .text { color: var(--text-muted); }
  .ritual .text, .ritual .lead { color: var(--ritual-deep); }
  .ritual .time { background: var(--ritual-soft); color: var(--ritual-deep); }
  .mood .text, .mood .lead { color: var(--journal-mood); }
  .accent .lead { color: var(--accent-sky-deep); }
  .outline .time { background: none; box-shadow: inset 0 0 0 1.5px color-mix(in srgb, var(--c), var(--text-strong) var(--tag-lift)); color: var(--ink-primary); }
  .outline .todo { color: var(--ink-secondary); }
</style>
