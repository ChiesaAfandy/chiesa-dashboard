<script lang="ts">
  import { showTime } from '../../../core/rules/showtime.svelte';
  import Icon from '../../../ui/Icon.svelte';
  // The Calendar's peek pages (level 1, Figma 118), under its widget:
  // In the order of the tabs:
  //   glance    Month: the month at a glance, deeper sky = more planned
  //   week      Week: this week, one line per day (Figma 127)
  //   coming    Agenda: the 7 days from tomorrow that have something, as light day bands
  //   activity  Activity: what you did each day this week (the action log), ✓ closed
  // Read-only. A day you click: with the Journal open on the other side (and
  // ⇄ linked) the Journal follows it and the day stays marked here; otherwise
  // it opens its day.
  import { actionDay, type Action } from '../../../core/activity';
  import type { PageContext } from '../../../core/modules';
  import { addDays, shortDate } from '../../../core/rules/time';
  import DateMark from '../DateMark.svelte';
  import ItemLine from '../ItemLine.svelte';
  import { daysBetween, lastOfMonth, mondayOf, monthCells, type DayInfo } from '../items';

  let { ctx, id }: { ctx: PageContext; id: string } = $props();

  const today = $derived(ctx.today);
  const month = $derived(today.slice(0, 7));
  let days = $state<Record<string, DayInfo>>({});
  let actions = $state<Action[]>([]);
  $effect(() => {
    void ctx.version;
    const from = id === 'glance' ? `${month}-01` : id === 'week' || id === 'activity' ? mondayOf(today) : addDays(today, 1); // Agenda: from tomorrow (today is the Journal's Timeline)
    const to = id === 'glance' ? lastOfMonth(month) : addDays(from, 6);
    void daysBetween(ctx, from, to).then((found) => (days = found));
    if (id === 'activity') {
      const months = [...new Set([from.slice(0, 7), to.slice(0, 7)])];
      void Promise.all(months.map((m) => ctx.actions(m))).then((all) => (actions = all.flat()));
    }
  });

  const openDay = (date: string) => {
    if (ctx.linked.pick(date)) return;
    if (ctx.has('journal', 'day')) ctx.open('journal', 'day', date);
    else ctx.open('calendar', 'month', date);
  };
  const picked = $derived(ctx.linked.day);
  const choose = (date: string, otherwise: () => void) => void (ctx.linked.pick(date) || otherwise());
  const when = (date: string) => {
    const n = Math.round((new Date(`${date}T12:00:00`).getTime() - new Date(`${today}T12:00:00`).getTime()) / 86_400_000);
    return n === 0 ? 'today' : n === 1 ? 'tomorrow' : `in ${n} days`;
  };
  const coming = $derived(Object.values(days).filter((d) => d.items.length).sort((a, b) => a.date.localeCompare(b.date)));
  const week = $derived(
    Object.values(days)
      .filter((d) => d.date <= today)
      .sort((a, b) => b.date.localeCompare(a.date))
      .map((d) => {
        const mine = actions.filter((a) => actionDay(a, ctx.clock.dayStartsAt) === d.date && a.matters);
        const count = (k: string) => mine.filter((a) => a.kind === k).length;
        const focus = mine.filter((a) => a.kind === 'focus').reduce((n, a) => n + (Number(/^(\d+)/.exec(a.detail ?? '')?.[1]) || 0), 0);
        return { ...d, done: count('done') + count('routine'), added: count('added'), focus, all: mine.length };
      }),
  );
  const shade = (n: number) => (n === 0 ? 0 : n < 2 ? 1 : n < 4 ? 2 : n < 6 ? 3 : 4);
</script>

{#if id === 'coming'}
  <p class="title"><span>Coming up</span><small>from tomorrow · 7 days · {coming.reduce((n, d) => n + d.items.length, 0)} planned</small></p>
  <div class="list">
    {#each coming as day (day.date)}
      <button class="band pick" class:today={day.date === today} class:picked={day.date === picked} onclick={() => openDay(day.date)}>
        <DateMark num={Number(day.date.slice(8))} today={day.date === today} size={22} />
        <b>{shortDate(day.date).replace(/ \w+$/, '')}</b><span>{when(day.date)}</span>
      </button>
      {#each day.items as item (item.title + (item.time ?? ''))}
        <ItemLine {item} size={14} onopen={() => openDay(item.date)} />
      {/each}
    {:else}
      <p class="empty">Nothing planned this week. Add things in the Journal or with Capture.</p>
    {/each}
  </div>
{:else if id === 'week'}
  <p class="title"><span>This week</span><small>{shortDate(mondayOf(today)).replace(/^\w+ /, '')} – {shortDate(addDays(mondayOf(today), 6)).replace(/^\w+ /, '')} · {Object.values(days).reduce((n, d) => n + d.items.length, 0)} planned</small></p>
  <div class="list">
    {#each Object.values(days).sort((a, b) => a.date.localeCompare(b.date)) as d (d.date)}
      <button class="band row" class:today={d.date === today} class:past={d.date < today} class:picked={d.date === picked} onclick={() => choose(d.date, () => ctx.open('calendar', 'week', d.date))}>
        <DateMark num={Number(d.date.slice(8))} today={d.date === today} closed={d.closed} size={22} dim={d.date < today} />
        <b>{shortDate(d.date).replace(/ \w+$/, '')}</b>
        <span class="sum">{d.items.length ? d.items.map((i) => (i.time ? `${showTime(i.time)} ${i.title}` : i.title)).join(' · ') : ''}</span>
      </button>
    {/each}
  </div>
  <p class="hint">One line per day · click a day to open it</p>
{:else if id === 'activity'}
  <p class="title"><span>This week</span><small>what you did, day by day</small></p>
  <div class="list">
    {#each week as d (d.date)}
      <button class="dayrow" class:picked={d.date === picked} onclick={() => choose(d.date, () => ctx.openFull('activity', d.date, undefined, 'calendar'))}>
        <DateMark num={Number(d.date.slice(8))} today={d.date === today} closed={d.closed} size={26} />
        <span class="dname">{shortDate(d.date).replace(/ \w+$/, '')}</span>
        {#if d.all}
          <span class="facts">
            {#if d.done}<i class="done"><Icon name="check" size={11} weight="bold" /> {d.done} done</i>{/if}
            {#if d.added}<i>+ {d.added} added</i>{/if}
            {#if d.focus}<i class="focus"><Icon name="timer" size={11} weight="bold" /> {d.focus} min focus</i>{/if}
          </span>
        {:else}
          <span class="facts quiet">{d.date === today ? 'nothing yet' : 'a quiet day'}</span>
        {/if}
      </button>
    {/each}
  </div>
{:else}
  <p class="title"><span>{new Date(`${month}-01T12:00:00`).toLocaleDateString('en-GB', { month: 'long' })}</span><small>at a glance · deeper sky = more planned</small></p>
  <div class="glance">
    {#each ['M', 'T', 'W', 'T', 'F', 'S', 'S'] as n}<span class="wd">{n}</span>{/each}
    {#each monthCells(month) as date (date)}
      {#if date.slice(0, 7) === month}
        <button class="cell" class:picked={date === picked} onclick={() => choose(date, () => ctx.open('calendar', 'month', date))} title={shortDate(date)}>
          <DateMark num={Number(date.slice(8))} today={date === today} closed={days[date]?.closed} shade={date === today ? 0 : shade(days[date]?.items.length ?? 0)} size={28} />
        </button>
      {:else}<span></span>{/if}
    {/each}
  </div>
{/if}

<style>
  .title { display: flex; align-items: baseline; gap: 10px; margin: 0 0 10px; }
  .title span { font: 500 20px/1 var(--font-title); }
  .title small { font: 500 12px var(--font-text); color: var(--ink-secondary); }
  .list { display: grid; gap: 2px; max-height: 100%; overflow: hidden; }
  .band { display: flex; align-items: center; gap: 8px; margin: 6px 0 2px; padding: 2px 10px 2px 4px; border-radius: 8px; background: #f4f6fb; font: 500 12px var(--font-text); color: var(--ink-secondary); }
  .band.today { background: var(--accent-sky-soft); }
  .band b { font: 800 13px var(--font-text); color: var(--ink-primary); }
  .band.today b { color: var(--accent-sky-deep); }
  .band span:last-child { margin-left: auto; }
  .band.row { width: 100%; min-height: 30px; border: none; cursor: pointer; text-align: left; }
  .band.row.past b { color: var(--ink-placeholder); }
  .band.row .sum.sum { margin-left: 6px; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; font: 600 12px var(--font-text); color: var(--ink-secondary); }
  .hint { margin: 8px 4px 0; font: 500 12px var(--font-text); color: var(--ink-placeholder); }
  .empty { margin: 8px 4px; font: 500 14px var(--font-text); color: var(--ink-placeholder); }
  .dayrow { display: flex; align-items: center; gap: 10px; min-height: 40px; padding: 0 6px; border: none; border-radius: var(--radius-row); background: none; cursor: pointer; text-align: left; font: inherit; color: inherit; }
  .dayrow:hover { background: var(--accent-sky-soft); }
  .dname { width: 64px; font: 700 14px var(--font-text); }
  .facts { display: flex; gap: 12px; font: 600 13px var(--font-text); color: var(--ink-primary); }
  .facts i { font-style: normal; }
  .facts .done { color: #158f88; }
  .facts .focus { color: var(--ritual-deep); }
  .facts.quiet { color: var(--ink-placeholder); }
  .glance { display: grid; grid-template-columns: repeat(7, 1fr); justify-items: center; row-gap: 4px; }
  .wd { font: 800 12px var(--font-text); color: var(--ink-placeholder); }
  .cell { border: none; background: none; padding: 0; cursor: pointer; border-radius: 8px; }
  /* The day the other side follows (⇄ linked). */
  .picked.picked { outline: 2px solid var(--accent-sky); outline-offset: 1px; }
  .band.pick { cursor: pointer; border: none; width: 100%; text-align: left; }
</style>
