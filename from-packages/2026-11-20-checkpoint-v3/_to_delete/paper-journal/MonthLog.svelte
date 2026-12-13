<script lang="ts">
  // The month as on paper: one line per date ("17 T  Dewi & Arif wedding"),
  // the day's mood as a small diamond, and a column per routine on the right
  // (filled = ticked that day). A line under each Sunday splits the weeks.
  // The line shows the day's events; a quiet day shows its first feeling (=).
  // Click a date to pick it (the open line then writes there); click it again
  // to open that day.
  import { LOG, TOP3 } from '../../core/format/day';
  import { getMeta, sectionEntries } from '../../core/format/doc';
  import type { PageContext } from '../../core/modules';
  import { addDays, dateOf } from '../../core/rules/time';
  import { routines, tickedIn } from './lists';

  let { ctx, month, picked, onpick }: { ctx: PageContext; month: string; picked?: string; onpick: (date: string) => void } = $props();

  const count = $derived(new Date(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0).getDate());
  const dates = $derived(Array.from({ length: count }, (_, i) => addDays(`${month}-01`, i)));
  $effect(() => {
    void ctx.ensurePage('routines');
    for (const d of dates) void ctx.ensureDay(d);
  });

  // One column per routine in use.
  // The letter is the first one of the name, or two when another routine
  // starts with the same letter (Water · Workout → Wa · Wo).
  const columns = $derived.by(() => {
    const list = routines(ctx.page('routines')).filter((r) => r.id);
    const first = (name: string) => name.trim()[0]?.toUpperCase() ?? '·';
    return list.map((r) => {
      const shared = list.filter((o) => first(o.text) === first(r.text)).length > 1;
      return { id: r.id!, name: r.text, letter: shared ? r.text.trim().slice(0, 2) : first(r.text) };
    });
  });

  function lineOf(date: string) {
    const doc = ctx.day(date);
    if (!doc) return { text: '', feeling: false, mood: undefined as string | undefined };
    const entries = [...sectionEntries(doc, TOP3), ...sectionEntries(doc, LOG)].map((e) => e.entry);
    const events = entries.filter((e) => e.mark === 'event' && e.indent === 0 && e.state !== 'moved');
    const feeling = entries.find((e) => e.mark === 'mood' && e.indent === 0);
    const text = events.length ? events.map((e) => e.text).join(' · ') : (feeling?.text ?? '');
    return { text, feeling: !events.length && !!feeling, mood: getMeta(doc, 'mood') || undefined };
  }
  const weekday = (date: string) => dateOf(date).toLocaleDateString('en-GB', { weekday: 'narrow' });
</script>

<div class="log">
  {#if columns.length}
    <div class="head" aria-hidden="true">
      {#each columns as c (c.id)}<span class="col" title={c.name}>{c.letter}</span>{/each}
    </div>
  {/if}
  {#each dates as date (date)}
    {@const line = lineOf(date)}
    {@const sunday = dateOf(date).getDay() === 0}
    <button class="day" class:today={date === ctx.today} class:picked={date === picked} class:past={date < ctx.today} class:week={sunday && date !== dates.at(-1)} onclick={() => onpick(date)} title={date === picked ? 'Click again to open the day' : 'Pick this date'}>
      <span class="num">{Number(date.slice(8))}</span>
      <span class="wd">{weekday(date)}</span>
      <span class="text" class:feeling={line.feeling}>{line.text}</span>
      <span class="mood" style:--c={line.mood ? `var(--mood-${line.mood})` : 'transparent'} title={line.mood ?? ''}></span>
      {#each columns as c (c.id)}
        {@const ticked = tickedIn(ctx.day(date), c.id)}
        <span class="col"><i class:ticked class:blank={date > ctx.today}></i></span>
      {/each}
    </button>
  {/each}
  {#if columns.length}
    <p class="key">{columns.map((c) => `${c.letter} ${c.name}`).join(' · ')}</p>
  {/if}
</div>

<style>
  .log { display: grid; padding: 2px 0 6px; }
  .head { display: flex; align-items: center; justify-content: flex-end; gap: 6px; padding-right: 6px; height: 20px; }
  .head .col { width: 22px; text-align: center; font: 700 11px var(--font-text); color: var(--ink-secondary); white-space: nowrap; }
  .day {
    display: flex;
    align-items: center;
    gap: 6px;
    height: 24px;
    padding: 0 6px;
    border: none;
    border-radius: 6px;
    background: none;
    cursor: pointer;
    text-align: left;
    font: 500 15px var(--font-text);
    color: var(--ink-primary);
  }
  .day:hover { background: var(--accent-sky-soft); }
  .day.week { border-bottom: 1px solid var(--line-default); border-radius: 6px 6px 0 0; }
  .day.today { background: var(--accent-sky-soft); }
  .day.today .num { color: var(--accent-sky-deep); font-weight: 700; }
  .day.picked { box-shadow: inset 0 0 0 1.5px var(--accent-sky); }
  .num { flex: none; width: 22px; text-align: right; font: 500 15px var(--font-title); }
  .wd { flex: none; width: 14px; font-size: 12px; color: var(--ink-secondary); }
  .text { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .past .text { color: var(--ink-secondary); }
  .text.feeling { color: var(--journal-mood); }
  .mood { flex: none; width: 9px; height: 9px; margin: 0 4px; transform: rotate(45deg); border-radius: 2px; background: var(--c); }
  .col { flex: none; width: 22px; display: grid; place-items: center; }
  .col i { width: 4px; height: 4px; border-radius: 50%; background: var(--line-default); }
  .col i.ticked { width: 9px; height: 9px; border-radius: 2px; transform: rotate(45deg); background: var(--accent-sky); }
  .col i.blank { background: transparent; }
  .key { margin: 8px 6px 0; font: 500 12px var(--font-text); color: var(--ink-secondary); }
</style>
