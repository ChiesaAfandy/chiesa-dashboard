<script lang="ts">
  import { ensureRitualPages, ritualsToday } from './rituals';
  $effect(() => ensureRitualPages(ctx));
  import { openReminderTimes } from './lists';
  // The Timeline tab: what's still to come at its real time, then now, then the day so far as a
  // compact log (decided 28 Nov, option C; reports 22.23 and 22.25).
  import { counts, isClosed } from '../../core/format/day';
  import type { PageProps } from '../../core/modules';
  import { longDate } from '../../core/rules/time';
  import PageHead from './parts/PageHead.svelte';
  import DayStory from './parts/DayStory.svelte';
  import { dayStory } from './parts/timeline';
  import ScrollArea from '../../ui/ScrollArea.svelte';

  let { ctx }: PageProps = $props();

  const doc = $derived(ctx.day(ctx.today));
  const story = $derived(dayStory(doc, ctx.now, ctx.clock, { today: true, closed: doc ? isClosed(doc) : false, reminders: openReminderTimes(ctx.page('routines'), doc, ctx.today), rituals: ritualsToday(ctx) }));
  const next = $derived(story.coming.find((i) => i.soon));
  const meta = $derived(`${doc ? counts(doc).logged : 0} logged${next ? ` · next: ${next.text} ${next.soon}` : ''}`);
  $effect(() => void ctx.ensurePage('routines'));
</script>

<div class="page">
  <PageHead {ctx} onfull={() => ctx.openFull('timeline')} tag="Timeline" title={longDate(ctx.today)} {meta} />
  <ScrollArea>
    <DayStory coming={story.coming} anytime={story.anytime} groups={story.groups} now={story.now} />
  </ScrollArea>
</div>

<style>
  .page { flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 14px; }
</style>
