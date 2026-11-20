<script lang="ts">
  // A line from the date spine: an event or a planned task on a date.
  //   "coming"  Month's Coming up:   ○ Fri 21 · Rina's fitting       [15.00] Wo
  //   "inline"  Future's dated plans: ○ Cousin's wedding · 18 Oct            Wo
  // Clicking opens that day. Drawn by the shared list row (ui/ListRow, audit R4c 6).
  import type { DateItem } from '../../../core/modules';
  import { dateOf, shortDate } from '../../../core/rules/time';
  import ListRow from '../../../ui/ListRow.svelte';

  let { item, onopen, variant = 'coming' }: { item: DateItem; onopen: () => void; variant?: 'coming' | 'inline' } = $props();

  const day = $derived(dateOf(item.date));
  const label = $derived(
    variant === 'coming'
      ? `${shortDate(item.date).replace(/ \w+$/, '')} · ${item.title}`
      : `${item.title} · ${day.getDate()} ${day.toLocaleDateString('en-GB', { month: 'short' })}`,
  );
</script>

<ListRow mark={item.kind === 'event' ? 'event' : 'task'} text={label} time={item.time} tag={item.tag} density="book" title="Open {shortDate(item.date)}" onclick={onopen} />
