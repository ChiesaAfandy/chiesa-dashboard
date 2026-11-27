<script lang="ts">
  import { showTime } from '../../../core/rules/showtime.svelte';
  // Day · Full page (Figma "Day · Full page"). Left: Top 3 and the Log with
  // the open line. Right: this week as date diamonds, the day's schedule on a
  // time line, "On my mind" (free text saved in the day file) and the mood.
  import { dayLines, isClosed, isInTop3, top3Slots } from '../../../core/format/day';
  import { getMeta, sectionText } from '../../../core/format/doc';
  import { MIND } from '../commands/day';
  import type { Mood } from '../../../core/model';
  import type { PageProps } from '../../../core/modules';
  import { addDays, dateOf, longDate, shortDate } from '../../../core/rules/time';
  import BookHead from '../parts/BookHead.svelte';
  import EmptyCard from '../parts/EmptyCard.svelte';
  import JournalRow from '../parts/JournalRow.svelte';
  import MoodPicker from '../parts/MoodPicker.svelte';
  import OpenLine from '../parts/OpenLine.svelte';
  import Section from '../parts/Section.svelte';
  import TimelineList from '../parts/TimelineList.svelte';
  import { buildTimeline } from '../parts/timeline';
  import ScrollArea from '../../../ui/ScrollArea.svelte';
  import RoutineTicks from '../RoutineTicks.svelte';
  import Diamond from '../../../ui/Diamond.svelte';
  import { dayPhase } from '../rules/day';
  import Icon from '../../../ui/Icon.svelte';

  let { ctx, date: shown }: PageProps = $props();

  const date = $derived(shown ?? ctx.today);
  const monday = $derived(addDays(date, -((dateOf(date).getDay() + 6) % 7)));
  const week = $derived(Array.from({ length: 7 }, (_, i) => addDays(monday, i)));
  $effect(() => {
    for (const d of week) void ctx.ensureDay(d);
    void ctx.ensureDay(date);
  });

  const doc = $derived(ctx.day(date));
  // One log in the order it was written (report 26 Nov): Top 3 lines keep their place, marked ① ② ③.
  const rest = $derived(doc ? dayLines(doc) : []);
  const slots = $derived(doc ? top3Slots(doc) : []);
  const kind = $derived(date === ctx.today ? 'Today' : date < ctx.today ? 'Past day' : 'Planned');
  const meta = $derived.by(() => {
    const tasks = rest.map((e) => e.entry).filter((e) => e.mark === 'task' && e.indent === 0);
    const count = (s: string) => tasks.filter((t) => t.state === s).length;
    const closed = doc && isClosed(doc) ? getMeta(doc, 'closed') : undefined;
    const parts = date < ctx.today ? ['Past day', `${count('done')} done`, `${count('moved') + count('scheduled')} moved on`] : [`${count('open')} open`, ...(count('moved') ? [`${count('moved')} moved`] : [])];
    if (date !== ctx.today) parts.push(`adding a line writes to ${shortDate(date).replace(/ \w+$/, '')}`);
    else if (closed && /T/.test(closed)) parts.push(`closed at ${closed.split('T')[1].replace('.', ':')}`);
    else parts.push(`close the day at ${showTime(ctx.clock.closeFrom)}`);
    return parts.join(' · ');
  });

  // Today's schedule: events and now (the Timeline tab shows everything).
  const schedule = $derived(
    buildTimeline(doc, ctx.now, ctx.clock, { closed: true }).filter((i) => i.kind === 'event' || (i.kind === 'now' && date === ctx.today)),
  );

  // On my mind: edited here, saved when you leave the box.
  let mind = $state('');
  $effect(() => {
    mind = doc ? sectionText(doc, MIND) : '';
  });
  const saveMind = () => {
    if (mind.trim() !== (doc ? sectionText(doc, MIND) : '')) void ctx.run('day.setMind', { date, text: mind });
  };

  // Close the day lives in the same spot here as in the ritual (decided 28 Nov): the diamond at the
  // bottom right. Today: quiet by day, purple from the close-the-day time (9 PM). A past day not closed: quiet,
  // never red. Closed: when, and a way back in.
  const closedAt = $derived.by(() => {
    const at = doc && isClosed(doc) ? getMeta(doc, 'closed') : undefined;
    return at && /T/.test(at) ? at.split('T')[1] : at ? 'looked at' : '';
  });
  const closeKey = $derived(
    date > ctx.today ? null
      : closedAt ? { tone: 'glass' as const, icon: 'check', label: /\d/.test(closedAt) ? `Closed ${showTime(closedAt)}` : 'Closed', title: 'Open Close the day again' }
      : date === ctx.today ? { tone: dayPhase(doc, ctx.now, ctx.clock, date) === 'open' ? ('glass' as const) : ('purple' as const), icon: 'moon-stars', label: 'Close the day', title: '' }
      : { tone: 'glass' as const, icon: 'moon-stars', label: 'Close this day', title: '' },
  );

  let editing = $state<string | null>(null);
  const go = (to: string) => ctx.openFull('day', to);
  const rankOf = (id?: string) => {
    const index = slots.findIndex(({ entry }) => entry.id === id);
    return index < 0 ? undefined : index + 1;
  };
  const short = (d: string) => shortDate(d).replace(/ \w+$/, '');
  const dots = (d: string) => {
    const day = ctx.day(d);
    return day ? Math.min(3, dayLines(day).length) : 0;
  };
</script>

<div class="book-page">
  <div class="left">
    <BookHead tag={kind} title={longDate(date)} {meta}
      nav={{ back: () => go(addDays(date, -1)), home: () => go(ctx.today), next: () => go(addDays(date, 1)), backLabel: short(addDays(date, -1)), homeLabel: 'Today', nextLabel: short(addDays(date, 1)), atHome: date === ctx.today }} />
    <ScrollArea>
      {#if !rest.length}
        <EmptyCard text={date < ctx.today ? 'Nothing was logged this day.' : 'Nothing logged yet.'} />
      {:else}
        <div class="rows" data-rows role="list">
          {#if rest.length}
          <Section title="Log" />
          {#each rest as { entry, line } (entry.id ?? `l${line}`)}
            <JournalRow {entry} {date} {ctx} rank={rankOf(entry.id)} inTop3={doc ? isInTop3(doc, entry.id!) : false} {slots} editing={editing === entry.id} onedit={(on) => (editing = on ? entry.id! : null)} />
          {/each}
        {/if}
        </div>
      {/if}
      <RoutineTicks {ctx} {date} />
      {#snippet footer()}
        <OpenLine today={ctx.today} {date} onsave={(mark, text, ignoreDate, day) => ctx.run('entry.add', { date, mark, text, ignoreDate, day })} />
      {/snippet}
    </ScrollArea>
  </div>

  <div class="right">
    <!-- ‹ › a week at a time (report 26 Nov), for filling in older weeks. -->
    <Section title={monday === addDays(ctx.today, -((dateOf(ctx.today).getDay() + 6) % 7)) ? 'This week' : `Week of ${dateOf(monday).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}`}>
      <span class="weeknav">
        <button title="The week before" aria-label="The week before" onclick={() => go(addDays(date, -7))}>‹</button>
        <button title="The week after" aria-label="The week after" onclick={() => go(addDays(date, 7))}>›</button>
      </span>
    </Section>
    <div class="week">
      {#each week as d (d)}
        <button class="wd" class:today={d === ctx.today} class:on={d === date} onclick={() => go(d)}>
          <span class="dia"><i></i><b>{dateOf(d).getDate()}</b></span>
          <span class="name">{dateOf(d).toLocaleDateString('en-GB', { weekday: 'short' })}</span>
          <span class="dots">{#each { length: dots(d) } as _}<i></i>{/each}</span>
        </button>
      {/each}
    </div>

    <Section title={date === ctx.today ? "Today's schedule" : 'Schedule'} />
    <div class="schedule">
      {#if schedule.length}
        <TimelineList items={schedule} compact />
      {:else}
        <p class="nothing">Nothing with a time.</p>
      {/if}
    </div>

    <Section title="On my mind" />
    <textarea bind:value={mind} onblur={saveMind} placeholder="Anything that's on your mind. It's kept in this day's file." rows="4"></textarea>

    <Section title="Mood" />
    <MoodPicker value={(doc && (getMeta(doc, 'mood') as Mood)) || undefined} onpick={(mood) => ctx.run('day.setMood', { date, mood })} />

    {#if closeKey}
      <span class="close-key" class:done={!!closedAt}>
        <Diamond size={closedAt ? 84 : 112} keycap tone={closeKey.tone} below label={closeKey.label} title={closeKey.title} onclick={() => ctx.openFull('day', date, 'closeDay')}>
          <Icon name={closeKey.icon} size={closedAt ? 20 : 28} weight="bold" />
        </Diamond>
      </span>
    {/if}
  </div>
</div>

<style>
  .book-page { display: contents; }
  .rows { display: grid; gap: 4px; padding: 2px 0 4px; }
  .weeknav { margin-left: auto; display: flex; gap: 4px; }
  .weeknav button { width: 26px; height: 24px; border: 1px solid var(--line-default); border-radius: var(--radius-row); background: var(--bg-surface); color: var(--accent-sky-deep); font: 700 14px/1 var(--font-text); cursor: pointer; }
  .weeknav button:hover { background: var(--accent-sky-soft); border-color: var(--accent-sky); }
  .week { display: flex; justify-content: space-between; margin: 6px 0 14px; }
  .wd { display: grid; justify-items: center; gap: 2px; width: 60px; padding: 0; border: none; background: none; cursor: pointer; }
  .dia { position: relative; width: 52px; height: 52px; display: grid; place-items: center; }
  .dia i { position: absolute; inset: 8px; transform: rotate(45deg); background: var(--bg-surface); border: 1px solid var(--line-default); border-radius: 5px; }
  .wd:hover .dia i { border-color: var(--accent-sky); background: var(--accent-sky-soft); }
  .dia b { position: relative; font: 500 21px/1 var(--font-title); color: var(--ink-primary); }
  .today .dia i { background: var(--accent-sky); border-color: var(--accent-sky); }
  .today .dia b { color: var(--ink-on-fill); }
  .on:not(.today) .dia i { border: 2px solid var(--accent-sky-deep); }
  .name { font: 500 12px var(--font-text); color: var(--ink-secondary); }
  .dots { display: flex; gap: 2px; height: 4px; }
  .dots i { width: 4px; height: 4px; border-radius: 50%; background: var(--accent-sky); }
  .schedule { min-height: 60px; max-height: 210px; overflow: hidden; margin-bottom: 12px; }
  .nothing { margin: 4px 0; font: 500 14px var(--font-text); color: var(--ink-placeholder); }
  textarea { height: 104px; margin-bottom: 12px; padding: 12px 14px; resize: none; border: 1px solid var(--line-default); border-radius: 10px; background: var(--bg-surface); font: 500 15px/1.5 var(--font-text); color: var(--ink-primary); user-select: text; }
  textarea:focus-visible { border-color: var(--accent-sky); }
  .close-key { position: absolute; right: 44px; bottom: 50px; }
</style>
