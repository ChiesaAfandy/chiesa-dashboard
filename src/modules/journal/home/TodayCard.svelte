<script lang="ts">
  // The Today card: the day's Top 3 on paper. The + on the corner opens the add line under it.
  // Since R4a (Home option B, date style 4 "Big and clean", Figma page 4) it is also the
  // day's header: a thin big date, "Friday, November" and the greeting beside it, and the
  // intention as the first line in handwriting, right above the Top 3.
  import { focusedLabel, focusedUnder } from '../parts/focused';
  import type { SlotProps } from '../../../core/modules';
  import { counts, intention, top3, top3Slots } from '../../../core/format/day';
  import { dateOf, greeting } from '../../../core/rules/time';
  import OpenLine from '../parts/OpenLine.svelte';
  import Row from '../parts/Row.svelte';
  import Evening from './Evening.svelte';

  let { ctx }: SlotProps = $props();

  const doc = $derived(ctx.day(ctx.today));
  const rows = $derived(doc ? top3(doc) : []);
  const slots = $derived(doc ? top3Slots(doc).map(({ entry }) => entry.id) : []);
  const openDay = () => ctx.open('journal', 'day');
  const count = $derived(doc ? counts(doc) : { open: 0, logged: 0 });
  const day = $derived(dateOf(ctx.today));
  const dayName = $derived(`${day.toLocaleDateString('en-GB', { weekday: 'long' })}, ${day.toLocaleDateString('en-GB', { month: 'long' })}`);
  const hello = $derived(`${greeting(ctx.now)}, ${ctx.prefs.shared.name}`);
  // The day file's intention, or the rotating one from Settings.
  const line = $derived((doc && intention(doc)) || ctx.intentionFor(ctx.today));
</script>

<!-- Like every Home card: the card or "Peek ›" opens the peek (the page you saw last), the title opens the panel. -->
<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<section class="card" data-hit onclick={(event) => { if (!(event.target as HTMLElement).closest('button')) ctx.peek('journal'); }}>
  <div class="ribbon" aria-hidden="true"></div>
  <button class="add" class:open={ctx.view.adding} data-hit="diamond" data-surface="adding" title="Add to today" aria-label="Add to today"
    onclick={() => ctx.addLine(!ctx.view.adding)}><span>+</span></button>

  <div class="head">
    <button class="tag" title="Expand" onclick={() => ctx.open('journal', 'day')}><span class="tag-diamond"></span>Today</button>
    <span class="date">
      <span class="num">{day.getDate()}</span>
      <span class="lines"><span class="day-name">{dayName}</span><span class="hello label-s">{hello}</span></span>
    </span>
  </div>
  {#if line}<p class="intention">{line}</p>{/if}

  {#if rows.length}
    <div class="rows">
      {#each rows as { entry }, index (entry.id ?? index)}
        {@const rank = slots.indexOf(entry.id) + 1}
        <Row entry={{ ...entry, tag: undefined }} rank={rank || undefined} today={ctx.today} focused={focusedLabel(focusedUnder(ctx.day(ctx.today), entry.id))}
          ontoggle={() => ctx.run('entry.done', { date: ctx.today, id: entry.id })} />
      {/each}
    </div>
  {:else}
    <p class="empty body-s">{count.logged ? 'No Top 3 yet. Hover a line and press ① to put it here.' : 'Nothing here yet. Press + or Ctrl+Alt+. and write your first line.'}</p>
  {/if}

  <div class="foot">
    <span class="meta label-s">{count.open || count.logged ? `${count.open} open · ${count.logged} logged` : 'nothing logged yet'}</span>
    <button class="btn small quiet" onclick={() => ctx.peek('journal')}>Open ›</button>
  </div>
</section>

{#if ctx.view.adding}
  <div class="drawer" data-hit data-surface="adding">
    <OpenLine
      today={ctx.today}
      autofocus
      onsave={(mark, text, ignoreDate, day) => ctx.run('entry.add', { date: ctx.today, mark, text, ignoreDate, day })}
      oncancel={() => ctx.addLine(false)}
    />
    <p class="hint label-s">Tab changes the mark · #wo sets the tag · “fri” plans it · Enter saves · Esc closes</p>
  </div>
{/if}
<Evening {ctx} />

<style>
  .card {
    position: relative;
    cursor: pointer;
    padding: 18px 24px 14px;
    background: var(--journal-paper);
    border: 1px solid var(--journal-border);
    border-radius: var(--radius-paper);
    box-shadow: var(--shadow-card);
  }
  .head { display: flex; align-items: center; gap: 16px; margin-bottom: 6px; padding-right: 110px; }
  .date { display: flex; align-items: center; gap: 10px; min-width: 0; }
  .num { font: 200 46px/1 var(--font-title); letter-spacing: -1px; color: var(--ink-primary); }
  .lines { display: grid; gap: 2px; min-width: 0; }
  .day-name { font: 400 17px/1.2 var(--font-title); color: var(--ink-primary); white-space: nowrap; }
  .hello { color: var(--ink-secondary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .intention { margin: 0 2px 12px; font: 400 18px/1.35 var(--font-hand); color: var(--ink-secondary); }
  .foot { display: flex; align-items: center; justify-content: space-between; margin: 8px 0 -4px; }
  .tag {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    padding: 5px 18px 5px 16px;
    color: var(--ink-on-fill);
    background: var(--ink-primary);
    border-radius: 6px 12px 6px 12px;
    box-shadow: 4px 6px 0 var(--accent-sky);
    font: 500 19px/1.35 var(--font-title);
  }
  .tag { border: none; cursor: pointer; }
  .tag:hover { box-shadow: 4px 6px 0 var(--accent-sky-deep); }
  .tag-diamond { width: 11px; height: 11px; transform: rotate(45deg); border: 1.5px solid currentColor; border-radius: 2px; }
  .meta { color: var(--ink-secondary); }

  .rows { display: grid; gap: var(--space-2); }
  .empty { margin: 8px 4px 12px; color: var(--ink-secondary); }

  .ribbon {
    position: absolute;
    top: -6px;
    right: 62px;
    width: 18px;
    height: 46px;
    background: var(--accent-sky);
    clip-path: polygon(0 0, 100% 0, 100% 100%, 50% 80%, 0 100%);
  }
  .add {
    position: absolute;
    top: 16px;
    right: 18px;
    width: 30px;
    height: 30px;
    padding: 0;
    border: none;
    background: var(--accent-sky);
    border-radius: 5px;
    transform: rotate(45deg);
    cursor: pointer;
    color: var(--ink-on-fill);
    transition: box-shadow var(--motion-fast), background var(--motion-fast);
  }
  .add span { display: block; transform: rotate(-45deg); font: 600 20px/1 var(--font-text); transition: transform var(--motion-base); }
  .add.open span { transform: rotate(0deg); }
  .add:hover { box-shadow: var(--shadow-glow); }
  .add:active { background: var(--accent-sky-deep); }

  /* The add line slides out from under the card. */
  .drawer {
    margin: -12px 8px 0;
    padding: 22px 12px 8px;
    background: var(--accent-sky-soft);
    border: 1px solid var(--accent-sky);
    border-top: none;
    border-radius: 0 0 var(--radius-paper) var(--radius-paper);
    animation: slide var(--motion-base) ease-out;
  }
  .hint { margin: 6px 4px 0; color: var(--ink-secondary); }
  @keyframes slide { from { opacity: 0; transform: translateY(-8px); } }
</style>
