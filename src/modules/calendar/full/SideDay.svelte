<script lang="ts">
  import { showTime } from '../../../core/rules/showtime.svelte';
  import Icon from '../../../ui/Icon.svelte';
  // The right column of every Calendar full page (Figma 120, 125, 126): the
  // picked day (its lines, "On this day, a year ago", open in the Journal). Since 1.9.0 E it is the
  // page's one widget, the whole height: the This week card it used to sit on is the same card as on
  // Home, so it went, and its "Next" line moved to the foot here.
  import type { PageContext } from '../../../core/modules';
  import { dateOf, longDate, shortDate } from '../../../core/rules/time';
  import ItemLine from '../ItemLine.svelte';
  import { brackets } from '../../../core/rules/overlap';
  import { daysBetween, itemsBetween, mine, nextTimed, type CalendarItem, type DayInfo, type Next } from '../items';

  let { ctx, day }: { ctx: PageContext; day: string } = $props();

  let info = $state<DayInfo | undefined>();
  let yearAgo = $state<CalendarItem[]>([]);
  $effect(() => {
    void ctx.version;
    const d = day;
    void daysBetween(ctx, d, d).then((found) => (info = found[d]));
    const back = `${Number(d.slice(0, 4)) - 1}${d.slice(4)}`;
    void itemsBetween(ctx, back, back).then((found) => (yearAgo = found));
  });
  const items = $derived(info?.items ?? []);
  const journal = $derived(!!ctx.role('day-page'));
  const weekday = $derived(dateOf(day).toLocaleDateString('en-GB', { weekday: 'long' }));
  const openDay = () => journal && ctx.openDay(day);
  let next = $state<Next>(null);
  $effect(() => {
    void ctx.version;
    void ctx.now;
    void nextTimed(ctx).then((n) => (next = n));
  });
</script>

<section class="picked" data-hit>
  <div class="big">
    <span class="num">{Number(day.slice(8))}</span>
    <div>
      <p class="wd">{weekday}</p>
      <p class="sub">{longDate(day).replace(/^\w+ \d+ /, '')}{day === ctx.today ? ' · today' : ''}</p>
      <p class="chips">
        <span class="chip">{mine(items).filter((i) => !i.ritual).length} planned</span>
        {#if items.some((i) => i.ritual)}<span class="chip ritual">{items.filter((i) => i.ritual).length} ritual</span>{/if}
        {#if info?.closed}<span class="chip ritual"><Icon name="check" size={11} weight="bold" /> closed</span>{/if}
      </p>
    </div>
  </div>
  <div class="lines">
    {#each items as item, i (`${item.outside?.id ?? item.module}:${item.title}:${item.time ?? ''}:${i}`)}
      <ItemLine {item} size={16} clash={brackets(items)[i]} onopen={openDay} />
    {:else}
      <p class="free">Nothing planned. A free day.</p>
    {/each}
  </div>
  {#if yearAgo.length}
    <div class="ago">
      <p class="label">On this day, a year ago</p>
      {#each yearAgo.slice(0, 2) as item}<p class="line">{item.time ? `${showTime(item.time)} ` : ''}{item.title}</p>{/each}
    </div>
  {/if}
  {#if next}
    <p class="next"><b>Next</b> · {next.date === ctx.today ? 'Today' : shortDate(next.date).replace(/ \w+$/, '')} {showTime(next.time)} {next.title}{#if next.from}<span> · {next.from}</span>{/if}</p>
  {/if}
  {#if journal}<button class="open" onclick={openDay}>Open {weekday.slice(0, 3)} {Number(day.slice(8))} in the {ctx.role('day-page')?.name} ›</button>{/if}
</section>


<style>
  .picked { position: absolute; left: 1336px; top: 212px; width: 512px; height: 725px; /* down to just above the dock */ box-sizing: border-box; display: flex; flex-direction: column; padding: 22px 28px 24px; background: var(--surface-glass); border: 1px solid var(--line-default); border-radius: var(--radius-glass); box-shadow: var(--shadow-panel); }
  .big { display: flex; gap: 20px; align-items: center; padding-bottom: 16px; border-bottom: 1px solid var(--line-soft); }
  .num { font: 200 64px/0.95 var(--font-title); color: var(--ink-primary); }
  .wd { margin: 0; font: 400 30px/1.1 var(--font-title); }
  .sub { margin: 4px 0 8px; font: 500 14px var(--font-text); color: var(--ink-secondary); }
  .chips { display: flex; gap: 6px; margin: 0; }
  .chip { padding: 2px 12px; border-radius: 11px; background: var(--accent-sky-soft); font: 700 var(--type-label) var(--font-text); color: var(--accent-sky-deep); }
  .chip.ritual { background: var(--ritual-soft); color: var(--ritual-deep); }
  .lines { flex: 1; min-height: 0; overflow: auto; mask-image: var(--scroll-fade); padding-bottom: 20px; display: grid; align-content: start; gap: 4px; padding-top: 12px; }
  .free { margin: 6px; font: 500 var(--type-read) var(--font-text); color: var(--ink-placeholder); }
  .ago { padding: 10px 0; border-top: 1px solid var(--line-soft); }
  .label { margin: 0 0 4px; font: 800 var(--type-label) var(--font-text); color: var(--ink-secondary); }
  .line { margin: 0; font: 500 var(--type-scan) var(--font-text); color: var(--ink-primary); }
  .open { height: 44px; border: none; border-radius: 12px; background: var(--accent-sky); cursor: pointer; font: 800 14px var(--font-text); color: var(--ink-on-fill); }
  /* Ends above the system strip (bottom right), which stays on full pages (foundation B5.2). */
  .next { margin: 10px 0 12px; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; font: 600 var(--type-label) var(--font-text); color: var(--ink-primary); }
  .next b { color: var(--accent-sky-deep); }
  .next span { color: var(--ink-secondary); }
</style>
