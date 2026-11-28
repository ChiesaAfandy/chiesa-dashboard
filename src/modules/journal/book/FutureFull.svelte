<script lang="ts">
  // Future · Full page (1.2.6, R9 §9, mock 29 Nov): one quarter per page, like Carroll's three months
  // a page; today the left page is Q4 2026 and the right Q1 2027, ‹ › a quarter at a time.
  //   A month that has started is one line: its target and "Open ›" (its Month page has the rest).
  //   A month ahead: its targets (set ahead, the Month page shows them when it comes), the lines
  //   waiting for it (no day yet), then what your days already hold in it, faint and date first.
  // The add line writes into the month picked with the month buttons; "Add a target" per month.
  import type { DateItem, PageProps } from '../../../core/modules';
  import { getMeta } from '../../../core/format/doc';
  import { monthPlace } from '../../../core/places';
  import { dateOf, isoDate, monthName, nextMonth } from '../../../core/rules/time';
  import BookHead from '../parts/BookHead.svelte';
  import JournalRow from '../parts/JournalRow.svelte';
  import OpenLine from '../parts/OpenLine.svelte';
  import Icon from '../../../ui/Icon.svelte';
  import Mark from '../../../ui/Mark.svelte';
  import Tag from '../../../ui/Tag.svelte';
  import ScrollArea from '../../../ui/ScrollArea.svelte';
  import { futureMonth, futureMonths, monthAlso, monthTargets, monthTop3 } from '../lists';

  let { ctx }: PageProps = $props();
  $effect(() => void ctx.ensurePage('future'));

  const thisMonth = $derived(ctx.today.slice(0, 7));
  /** The first month of a quarter, `by` quarters from this one. */
  const qStart = (by: number) => {
    const y = Number(thisMonth.slice(0, 4));
    const q = Math.floor((Number(thisMonth.slice(5, 7)) - 1) / 3) + by;
    const year = y + Math.floor(q / 4);
    const qi = ((q % 4) + 4) % 4;
    return `${year}-${String(qi * 3 + 1).padStart(2, '0')}`;
  };
  let offset = $state(0);
  const qMonths = (first: string) => [first, nextMonth(`${first}-01`), nextMonth(`${nextMonth(`${first}-01`)}-01`)];
  const leftQ = $derived(qMonths(qStart(offset)));
  const rightQ = $derived(qMonths(qStart(offset + 1)));
  const shown = $derived([...leftQ, ...rightQ]);
  const qName = (first: string) => `Q${Math.floor((Number(first.slice(5, 7)) - 1) / 3) + 1} ${first.slice(0, 4)}`;
  const short = (m: string) => dateOf(`${m}-01`).toLocaleDateString('en-GB', { month: 'short' });
  $effect(() => {
    for (const m of shown) void ctx.ensurePage(monthPlace(m));
  });
  const doc = $derived(ctx.page('future'));
  /** Months further out than the spread that already hold something (shown after the right page's quarter). */
  const further = $derived(offset === 0 ? futureMonths(doc).filter((m) => m > rightQ[2]) : []);

  let dated = $state<DateItem[]>([]);
  $effect(() => {
    void ctx.version;
    const end = [...shown, ...further].at(-1)!;
    void ctx.between(`${shown[0]}-01`, isoDate(new Date(Number(end.slice(0, 4)), Number(end.slice(5, 7)), 0, 12)))
      .then((items) => (dated = items.filter((i) => i.date > ctx.today && (i.kind === 'event' || i.kind === 'task'))));
  });

  let editing = $state<string | null>(null);
  let picked = $state<string | undefined>();
  const ahead = $derived([...shown, ...further].filter((m) => m > thisMonth));
  const chosen = $derived(picked && ahead.includes(picked) ? picked : ahead[0]);
  let writing = $state<{ month: string; text: string } | null>(null);
  function addTarget() {
    if (writing?.text.trim()) void ctx.run('month.target', { month: writing.month, text: writing.text });
    writing = null;
  }
  const stats = $derived.by(() => {
    let targets = 0, plans = 0;
    for (const m of ahead) { targets += monthTargets(ctx.page(monthPlace(m))).length; plans += futureMonth(doc, m).length; }
    return `${targets} ${targets === 1 ? 'target' : 'targets'} ahead · ${plans} ${plans === 1 ? 'plan' : 'plans'} · ${dated.length} on a day`;
  });
  const dayLabel = (d: string) => `${Number(d.slice(8))} ${dateOf(d).toLocaleDateString('en-GB', { weekday: 'short' })}`;
</script>

{#snippet started(month: string)}
  {@const plan = ctx.page(monthPlace(month))}
  {@const targets = monthTargets(plan).map((e) => e.entry)}
  {@const done = [...monthTop3(plan), ...monthAlso(plan)].filter(({ entry }) => entry.mark === 'task' && entry.state === 'done').length}
  <div class="past" class:now={month === thisMonth}>
    <span class="time">{short(month)}</span>
    <span class="what">
      {#if month === thisMonth}<b>this month</b> · {/if}
      {#if targets.length}Target{targets.length > 1 ? 's' : ''}: {targets.map((t) => (t.state === 'done' ? `✓ ${t.text}` : t.text)).join(' · ')}{:else}{plan && getMeta(plan, 'started') ? 'no target' : 'not started'}{/if}
      {#if done} · {done} done{/if}
    </span>
    <button class="go" onclick={() => ctx.openFull('month', `${month}-01`)}>Open<Icon name="caret-right" size={11} weight="bold" /></button>
  </div>
{/snippet}

{#snippet ahead1(month: string)}
  {@const targets = monthTargets(ctx.page(monthPlace(month)))}
  {@const lines = futureMonth(doc, month)}
  {@const days = dated.filter((item) => item.date.startsWith(month))}
  <h3 class="label">{monthName(month, ctx.today)}</h3>
  {#if targets.length}
    <p class="sub">Target{targets.length > 1 ? 's' : ''}</p>
    {#each targets as { entry } (entry.id)}
      <JournalRow {entry} date={monthPlace(month)} {ctx} editing={editing === entry.id} onedit={(on) => (editing = on ? entry.id! : null)} />
    {/each}
  {/if}
  {#if writing?.month === month}
    <div class="write">
      <!-- svelte-ignore a11y_autofocus -->
      <input bind:value={writing.text} placeholder="a milestone for {monthName(month, ctx.today).split(' ')[0]}…" autofocus
        onkeydown={(e) => { if (e.key === 'Enter') addTarget(); if (e.key === 'Escape') writing = null; }} />
      <button class="key main" onclick={addTarget}>Add</button>
    </div>
  {:else}
    <button class="key add" onclick={() => (writing = { month, text: '' })}><Icon name="plus" size={12} weight="bold" />Add a target</button>
  {/if}
  {#each lines as { entry } (entry.id)}
    <JournalRow {entry} date="future" {ctx} editing={editing === entry.id} onedit={(on) => (editing = on ? entry.id! : null)} />
  {/each}
  {#if days.length}
    <ol class="dated">
      {#each days as item (item.date + item.title + (item.id ?? ''))}
        <li>
          <span class="time">{dayLabel(item.date)}</span>
          <span class="glyph"><Mark mark={item.kind === 'task' ? 'task' : 'event'} size={12} /></span>
          <button class="text" onclick={() => ctx.openFull('day', item.date)}>{item.title}</button>
          {#if item.tag && item.tag !== 'me'}<Tag tag={item.tag} faint />{/if}
        </li>
      {/each}
    </ol>
  {/if}
  {#if !targets.length && !lines.length && !days.length && writing?.month !== month}<p class="nothing">Nothing planned yet.</p>{/if}
{/snippet}

{#snippet quarter(months: string[])}
  <div class="qhead"><b>{qName(months[0])}</b><span>{short(months[0])} – {short(months[2])}</span></div>
  {#each months as m (m)}
    {#if m <= thisMonth}{@render started(m)}{:else}{@render ahead1(m)}{/if}
  {/each}
{/snippet}

<div class="book-page">
  <div class="left">
    <BookHead tag="Future" title="{qName(leftQ[0])} – {qName(rightQ[0])}" meta={stats}
      nav={{ back: () => (offset -= 1), home: () => (offset = 0), next: () => (offset += 1), backLabel: qName(qStart(offset - 1)).replace(` ${thisMonth.slice(0, 4)}`, ''), homeLabel: 'Now', nextLabel: qName(qStart(offset + 2)), atHome: offset === 0 }} />
    <ScrollArea>
      <div class="rows" data-rows role="list">{@render quarter(leftQ)}</div>
    </ScrollArea>
  </div>
  <div class="right">
    <ScrollArea>
      <div class="rows" data-rows role="list">
        {@render quarter(rightQ)}
        {#each further as m (m)}{@render ahead1(m)}{/each}
      </div>
      {#snippet footer()}
        {#if ahead.length}
          <div class="pills">
            {#each ahead as m (m)}<button class:on={chosen === m} onclick={() => (picked = m)}>{short(m)}</button>{/each}
          </div>
          <OpenLine today={ctx.today} marks={['task', 'event', 'note']} months target={monthName(chosen, ctx.today)} placeholder="plan for {monthName(chosen, ctx.today).split(' ')[0]}…"
            onsave={(mark, text, ignoreDate, day) => ctx.run('entry.add', { date: 'future', mark, text, ignoreDate, month: chosen, day })} />
        {/if}
      {/snippet}
    </ScrollArea>
  </div>
</div>

<style>
  .book-page { display: contents; }
  .rows { display: grid; gap: 2px; padding: 2px 0 4px; }
  .qhead { display: flex; align-items: baseline; gap: 10px; margin: 0 0 8px; }
  .qhead b { font: 400 22px var(--font-title); color: var(--ink-primary); }
  .qhead span { font: 500 12px var(--font-text); color: var(--ink-secondary); }
  .label { margin: 14px 0 4px; font: 700 12px var(--font-text); color: var(--ink-secondary); }
  .sub { margin: 2px 0 0; font: 700 12px var(--font-text); color: var(--accent-sky-deep); }
  .past { display: flex; align-items: center; gap: 12px; min-height: 36px; padding: 4px 8px 4px 0; border-radius: var(--radius-row); }
  .past.now { background: var(--accent-sky-soft); }
  .past .time { width: 62px; flex: none; text-align: right; font: 700 12px var(--font-text); color: var(--ink-secondary); }
  .past.now .time, .past.now b { color: var(--accent-sky-deep); }
  .past .what { flex: 1; min-width: 0; font: 500 14px/1.3 var(--font-text); color: var(--ink-secondary); }
  .go { flex: none; display: inline-flex; align-items: center; gap: 3px; height: 24px; padding: 0 9px; border: 1px solid var(--line-default); border-radius: var(--radius-chip); background: var(--bg-surface); cursor: pointer; font: 700 12px var(--font-text); color: var(--accent-sky-deep); }
  .key { display: inline-flex; align-items: center; gap: 4px; height: 26px; padding: 0 10px; border: 1px solid var(--line-default); border-radius: var(--radius-chip); background: var(--bg-surface); cursor: pointer; font: 700 12px var(--font-text); color: var(--ink-secondary); }
  .key.main { border-color: var(--accent-sky); color: var(--accent-sky-deep); }
  .key.add { justify-self: start; margin: 2px 0 4px; border-style: dashed; border-color: var(--accent-sky); color: var(--accent-sky-deep); }
  .write { display: flex; gap: 8px; align-items: center; padding: 4px 0; }
  .write input { flex: 1; min-width: 0; height: 30px; padding: 0 8px; border: 1px solid var(--accent-sky); border-radius: var(--radius-chip); background: var(--bg-surface); color: var(--ink-primary); font: 500 15px var(--font-text); }
  .dated { margin: 2px 0 0; padding: 0; list-style: none; display: grid; gap: 2px; }
  .dated li { display: flex; align-items: flex-start; gap: 12px; min-height: 28px; padding: 4px 8px 4px 0; font: 500 15px/1.3 var(--font-text); }
  .dated .time { width: 62px; flex: none; padding-top: 2px; text-align: right; font: 600 12px var(--font-text); color: var(--ink-placeholder); white-space: nowrap; }
  .dated .glyph { width: 12px; flex: none; padding-top: 2px; display: grid; place-items: center; color: var(--ink-placeholder); }
  .dated .text { flex: 1; min-width: 0; padding: 0; border: 0; background: none; cursor: pointer; text-align: left; font: inherit; color: var(--ink-secondary); }
  .dated .text:hover { color: var(--accent-sky-deep); }
  .nothing { margin: 2px 0 4px 74px; font: 500 14px var(--font-text); color: var(--ink-placeholder); }
  .pills { display: flex; flex-wrap: wrap; gap: 4px; margin-bottom: 6px; }
  .pills button { height: 26px; padding: 0 12px; border: 1px solid var(--line-default); border-radius: 13px; background: var(--bg-surface); cursor: pointer; font: 700 12px var(--font-text); color: var(--ink-secondary); }
  .pills button.on { color: var(--ink-on-fill); background: var(--accent-sky); border-color: var(--accent-sky); }
</style>
