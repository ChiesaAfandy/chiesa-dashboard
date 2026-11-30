<script lang="ts">
  // Under the Day page's head (R9 §11, mock 29 Nov): today's reminders (each time a chip, the one due
  // now lit) and the habits planned for the day, one tap to tick. A habit with set days that was
  // missed this week asks once for a replacement day (or Skip this week). Nothing here on a day
  // with nothing to tick. Past days show their habits only (to tick late), never reminders.
  import type { PageContext } from '../../../core/modules';
  import type { Entry } from '../../../core/model';
  import { addDays, dateOf, minutesOf, shortDate } from '../../../core/rules/time';
  import { isDue, missedDays, parseRhythm, slotId, splitRhythm } from '../rules/routines';
  import { coming as comingOf, reminders, routines, tickLine, tickState, tickedIn } from '../lists';
  import { getMeta } from '../../../core/format/doc';
  import { monthPlace } from '../../../core/places';

  /** `bare`: no frame (inside a widget or a panel). */
  let { ctx, date, bare = false, empty }: { ctx: PageContext; date: string; bare?: boolean; empty?: string } = $props();
  const isToday = $derived(date === ctx.today);
  $effect(() => {
    void ctx.ensurePage('routines');
    for (let back = 1; back <= 7; back++) void ctx.ensureDay(addDays(date, -back));
    for (let ahead = 1; ahead <= 7; ahead++) void ctx.ensureDay(addDays(date, ahead));
    void ctx.ensurePage(monthPlace(date.slice(0, 7)));
    void ctx.ensurePage(monthPlace(addDays(date, 7).slice(0, 7)));
  });
  const doc = $derived(ctx.day(date));
  const list = $derived(ctx.page('routines'));
  const nowMin = $derived(ctx.now.getHours() * 60 + ctx.now.getMinutes());

  /** Today's reminder chips: one per time (or one, untimed). */
  const chips = $derived.by(() => {
    if (!isToday) return [];
    void ctx.version;
    const out: Array<{ id: string; text: string; label: string; done: boolean; now: boolean }> = [];
    for (const r of reminders(list)) {
      const { rhythm, times } = splitRhythm(r.rhythm);
      if (!r.id || !isDue(rhythm, date, () => false)) continue;
      if (!times.length) out.push({ id: r.id, text: r.text, label: r.text, done: tickedIn(doc, r.id), now: false });
      for (const t of times) {
        const id = slotId(r.id, t);
        const done = tickedIn(doc, id);
        out.push({ id, text: `${r.text} ${t}`, label: `${r.text} ${t}`, done, now: !done && minutesOf(t) <= nowMin && nowMin - minutesOf(t) < 120 });
      }
    }
    return out;
  });

  const ticked = (id: string) => (d: string) => tickedIn(ctx.day(d), id);
  /** Habits asked for on this day: their rhythm says so, or a replacement was planned here. */
  const habits = $derived.by(() => {
    void ctx.version;
    return routines(list).filter((h) => {
      if (!h.id) return false;
      const rhythm = parseRhythm(h.rhythm);
      if (tickLine(doc, h.id)?.state === 'open') return true;
      return rhythm.kind !== 'whenever' && isDue(rhythm, date, ticked(h.id));
    });
  });
  const planned = (h: Entry) => tickLine(doc, h.id!)?.state === 'open' || tickLine(doc, h.id!)?.from;

  /** One missed day per habit (the newest), only on today. */
  const missed = $derived.by(() => {
    if (!isToday) return [];
    void ctx.version;
    return routines(list).flatMap((h) => {
      if (!h.id) return [];
      const days = missedDays(parseRhythm(h.rhythm), date, (d) => tickState(ctx.day(d), h.id!));
      return days.length ? [{ habit: h, day: days[0] }] : [];
    });
  });
  const choices = $derived([date, addDays(date, 1), addDays(date, 2)]);
  /** Repeating tasks coming soon (their heads-up), only on today (1.4.0). */
  const soon = $derived.by(() => {
    if (!isToday) return [];
    void ctx.version;
    return comingOf(list, date, (d) => ctx.day(d), (m) => { const doc = ctx.page(monthPlace(m)); return !!doc && !!getMeta(doc, 'started'); });
  });
  const inDays = (n: number) => (n === 1 ? 'tomorrow' : `in ${n} days`);
  const dayWord = (d: string) => (d === ctx.today ? 'Today' : `${dateOf(d).toLocaleDateString('en-GB', { weekday: 'short' })} ${Number(d.slice(8))}`);
</script>

{#if chips.length || habits.length || missed.length || soon.length}
  <div class="strip" class:bare>
    {#if soon.length}
      <div class="row">
        <span class="what coming">Coming</span>
        {#each soon as s (s.id + s.date)}
          <button class="chip soon" title="Open {dayWord(s.date)}" onclick={() => ctx.open('journal', 'day', s.date)}><i></i>{s.text} · {dayWord(s.date)} · {inDays(s.days)}</button>
        {/each}
      </div>
    {/if}
    {#if chips.length}
      <div class="row">
        <span class="what">Reminders</span>
        {#each chips as c (c.id)}
          <button class="chip round" class:done={c.done} class:now={c.now} aria-pressed={c.done}
            onclick={() => ctx.run('routine.tick', { date, id: c.id, text: c.text })}><i></i>{c.label}{c.now ? ' · now' : ''}</button>
        {/each}
      </div>
    {/if}
    {#if habits.length}
      <div class="row">
        <span class="what">Habits</span>
        {#each habits as h (h.id)}
          {@const done = tickedIn(doc, h.id!)}
          <button class="chip" class:done aria-pressed={done} onclick={() => ctx.run('routine.tick', { date, id: h.id, text: h.text })}><i></i>{h.text}{planned(h) ? ' · replacement' : ''}</button>
        {/each}
      </div>
    {/if}
    {#each missed as { habit, day } (habit.id)}
      <div class="missed">
        <span class="mt"><b>{habit.text}</b> · missed {shortDate(day)} · another day?</span>
        <span class="md">
          {#each choices as d (d)}<button onclick={() => ctx.run('routine.replace', { id: habit.id, text: habit.text, missed: day, to: d })}>{dayWord(d)}</button>{/each}
          <button class="quiet" onclick={() => ctx.run('routine.replace', { id: habit.id, text: habit.text, missed: day, to: 'skip' })}>Skip this week</button>
        </span>
      </div>
    {/each}
  </div>
{:else if empty}
  <p class="none">{empty}</p>
{/if}

<style>
  .strip { flex: none; display: grid; gap: 6px; margin: -4px 0 10px; padding: 8px 10px; border: 1px solid var(--line-default); border-radius: var(--radius-row); }
  .strip.bare { margin: 0; padding: 0; border: 0; }
  .none { margin: 6px 0; font: 500 13px var(--font-text); color: var(--ink-secondary); }
  .row { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
  .what { width: 70px; flex: none; font: 700 12px var(--font-text); color: var(--accent-sky-deep); }
  .chip { display: inline-flex; align-items: center; gap: 6px; height: 32px; padding: 0 10px; border: 1px solid var(--line-default); border-radius: 14px; background: var(--bg-surface); cursor: pointer; font: 600 12px var(--font-text); color: var(--ink-primary); }
  .chip:hover { border-color: var(--accent-sky); }
  .chip i { width: 9px; height: 9px; transform: rotate(45deg); border: 1.5px solid var(--ink-secondary); border-radius: 1.5px; }
  .chip.round i { transform: none; width: 10px; height: 10px; border-radius: 50%; }
  .chip.done { color: var(--done-text); }
  .chip.done i { background: var(--done-text); border-color: var(--done-text); }
  .chip.now { border-color: var(--accent-sky); background: var(--accent-sky-soft); color: var(--accent-sky-deep); }
  .missed { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; padding: 6px 8px; border-radius: var(--radius-chip); background: color-mix(in srgb, var(--signal-red) 12%, transparent); }
  .mt { flex: 1; min-width: 160px; font: 500 13px var(--font-text); color: var(--ink-primary); }
  .md { display: flex; flex-wrap: wrap; gap: 4px; }
  .md button { height: 32px; padding: 0 9px; border: 1px solid var(--line-default); border-radius: var(--radius-chip); background: var(--bg-surface); cursor: pointer; font: 700 12px var(--font-text); color: var(--accent-sky-deep); }
  .md button:hover { border-color: var(--accent-sky); }
  .md button.quiet { color: var(--ink-secondary); }
  .what.coming { color: var(--ink-primary); }
  .chip.soon i { border-color: var(--special-gold); }
  .chip.soon { border-color: var(--special-gold); background: color-mix(in srgb, var(--special-gold) 14%, transparent); }
</style>
