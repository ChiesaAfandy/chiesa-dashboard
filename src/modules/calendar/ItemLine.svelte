<script lang="ts">
  // One line in the Calendar: its mark (○ event, ◇ task, purple ◆ ritual), the time chip,
  // the title and the tag. Drawn by the shared list row (ui/ListRow, audit R4c 6).
  // Things at the same time are joined by a thin bracket on the left (R12 D18): a group, not a warning.
  // An outside calendar's event (1.7.0): its letter instead of the mark, the time chip outlined in
  // its colour, the place where a tag would be; free time is faint.
  import type { Bracket } from '../../core/rules/overlap';
  import ListRow from '../../ui/ListRow.svelte';
  import type { CalendarItem } from './items';
  import OutsideMark from './OutsideMark.svelte';
  import { pointOutside } from './outside/write';

  // size 16 = the read density (1.9.0), 15 = sheet, smaller = compact.
  let { item, onopen, size = 16, clash }: { item: CalendarItem; onopen: () => void; size?: number; clash?: Bracket } = $props();
</script>

<div class="line {clash ?? ''}" title={clash ? 'At the same time as the line next to it' : undefined} data-outside={item.outside ? item.outside.id : undefined}
  role="presentation" oncontextmenu={() => pointOutside(item)}>
  {#if item.outside}
    <ListRow time={item.time} todo={!item.time} text={item.title} meta={item.place} outline={item.outside.colour} muted={item.outside.free}
      density={size >= 16 ? 'read' : size >= 15 ? 'sheet' : 'compact'} onclick={onopen} title="{item.title} · {item.outside.name}{item.place ? ` · ${item.place}` : ''}">
      {#snippet lead()}<OutsideMark {item} size={size >= 15 ? 22 : 18} />{/snippet}
    </ListRow>
  {:else}
    <ListRow mark={item.ritual ? 'done' : item.kind === 'event' ? 'event' : 'task'} time={item.time} todo={!item.time} text={item.title}
      tag={item.ritual ? undefined : item.tag} tone={item.ritual ? 'ritual' : undefined} density={size >= 16 ? 'read' : size >= 15 ? 'sheet' : 'compact'} onclick={onopen} />
  {/if}
</div>

<style>
  .line { position: relative; }
  .line.start::before, .line.mid::before, .line.end::before { content: ''; position: absolute; left: 1px; width: 2px; background: var(--accent-sky); pointer-events: none; }
  /* the bracket's ends turn toward the rows, like [ */
  .line.start::after, .line.end::after { content: ''; position: absolute; left: 1px; top: calc(50% - 1px); width: 6px; height: 2px; border-radius: 2px; background: var(--accent-sky); pointer-events: none; }
  .line.start::before { top: 50%; bottom: -4px; border-radius: 2px 2px 0 0; }
  .line.mid::before { top: -4px; bottom: -4px; }
  .line.end::before { top: -4px; bottom: 50%; border-radius: 0 0 2px 2px; }
</style>
