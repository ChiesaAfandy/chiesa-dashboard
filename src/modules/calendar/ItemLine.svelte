<script lang="ts">
  // One line in the Calendar: its mark (○ event, ◇ task, purple ◆ ritual), the time chip,
  // the title and the tag. Drawn by the shared list row (ui/ListRow, audit R4c 6).
  import ListRow from '../../ui/ListRow.svelte';
  import type { CalendarItem } from './items';

  let { item, onopen, size = 15 }: { item: CalendarItem; onopen: () => void; size?: number } = $props();
</script>

<ListRow mark={item.ritual ? 'done' : item.kind === 'event' ? 'event' : 'task'} time={item.time} todo={!item.time} text={item.title}
  tag={item.ritual ? undefined : item.tag} tone={item.ritual ? 'ritual' : undefined} density={size >= 15 ? 'sheet' : 'compact'} onclick={onopen} />
