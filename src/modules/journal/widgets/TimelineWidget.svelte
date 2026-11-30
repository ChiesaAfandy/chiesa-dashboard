<script lang="ts">
  import { ensureRitualPages, ritualsToday } from '../rituals';
  $effect(() => ensureRitualPages(ctx));
  import { openReminderTimes } from '../lists';
  // The Timeline widget (Book, under the clock on the Day page; the widgets follow the page before in the
  // order Timeline · Day · Month · Future · Someday · Routines, decided 28 Nov): the rest of today at its
  // times, and how many open tasks have no time.
  import { isClosed } from '../../../core/format/day';
  import type { PageProps } from '../../../core/modules';
  import { showTime } from '../../../core/rules/showtime.svelte';
  import WidgetCard from '../parts/WidgetCard.svelte';
  import TimelineList from '../parts/TimelineList.svelte';
  import { dayStory } from '../parts/timeline';

  let { ctx }: PageProps = $props();
  const doc = $derived(ctx.day(ctx.today));
  const story = $derived(dayStory(doc, ctx.now, ctx.clock, { today: true, closed: doc ? isClosed(doc) : false, reminders: openReminderTimes(ctx.page('routines'), doc, ctx.today), rituals: ritualsToday(ctx) }));
  $effect(() => void ctx.ensurePage('routines'));
</script>

<WidgetCard icon="timeline" title="Rest of today">
  {#snippet aside()}<span class="aside label-s">until {showTime(ctx.clock.lightsOut)}</span>{/snippet}
  <TimelineList items={story.coming.slice(0, 3)} compact />
  {#if story.anytime.length}<p class="anytime">and {story.anytime.length} open {story.anytime.length === 1 ? 'task' : 'tasks'} without a time</p>{/if}
</WidgetCard>

<style>
  .aside { color: var(--ink-secondary); }
  .anytime { margin: 4px 0 0 74px; font: 500 13px var(--font-text); color: var(--ink-secondary); }
</style>
