<script lang="ts">
  // The Timeline tab (Figma "Day · Panel · Timeline tab"): today on a time
  // line, with now, the next event, the evening ritual and lights out.
  import { counts, isClosed } from '../../core/format/day';
  import type { PageProps } from '../../core/modules';
  import { longDate } from '../../core/rules/time';
  import PageHead from '../../journal/PageHead.svelte';
  import TimelineList from '../../journal/TimelineList.svelte';
  import { buildTimeline } from '../../journal/timeline';
  import ScrollArea from '../../ui/ScrollArea.svelte';

  let { ctx }: PageProps = $props();

  const doc = $derived(ctx.day(ctx.today));
  const items = $derived(buildTimeline(doc, ctx.now, ctx.clock, { closed: doc ? isClosed(doc) : false }));
  const next = $derived(items.find((i) => i.soon));
  const meta = $derived(`${doc ? counts(doc).logged : 0} logged${next ? ` · next: ${next.text} ${next.soon}` : ''}`);
</script>

<div class="page">
  <PageHead onfull={() => ctx.openFull('day')} tag="Timeline" title={longDate(ctx.today)} {meta} />
  <ScrollArea>
    <TimelineList {items} />
    <p class="hint">Lines with a time show here: events, and notes, moods and done tasks at the time you wrote them.</p>
  </ScrollArea>
</div>

<style>
  .page { flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 14px; }
  .hint { margin: 14px 0 0; font: 500 12px var(--font-text); color: var(--ink-secondary); }
</style>
