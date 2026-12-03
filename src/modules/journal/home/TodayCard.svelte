<script lang="ts">
  import Diamond from '../../../ui/Diamond.svelte';
  import Icon from '../../../ui/Icon.svelte';
  import TitleTag from '../../../ui/TitleTag.svelte';
  // The Today card: the day's Top 3 on paper. The + on the corner opens the small Day sheet with the add line at its foot (bug report 21 Nov).
  // Since R4a (Home option B, date style 4 "Big and clean", Figma page 4) it is also the
  // day's header: a thin big date, "Friday, November" and the greeting beside it, and the
  // intention as the first line in handwriting, right above the Top 3.
  import { focusedLabel, focusedUnder } from '../parts/focused';
  import type { SlotProps } from '../../../core/modules';
  import { counts, intention, top3Slots } from '../../../core/format/day';
  import { dateOf, greeting } from '../../../core/rules/time';
  import { ADD_LINE } from './addLine';
  import Row from '../parts/Row.svelte';
  import { flip } from 'svelte/animate';
  import { slide } from 'svelte/transition';

  let { ctx }: SlotProps = $props();

  const doc = $derived(ctx.day(ctx.today));
  // The next three open priorities by rank; done ones fold into "✓ n done" (decided 27 Nov, report 11.39:
  // "get the 4 inside after some of the task is done").
  const all = $derived(doc ? top3Slots(doc) : []);
  // A line ticked here stays a moment so its tick is seen (3 Dec), then folds away and the next slides up.
  let held = $state<string[]>([]);
  const rows = $derived.by(() => {
    let open = 0;
    return all.filter(({ entry }) => {
      if (entry.id && held.includes(entry.id)) return true;
      return entry.state === 'open' && ++open <= 3;
    });
  });
  function tick(entry: { id?: string; state: string }) {
    const id = entry.id;
    if (id && entry.state === 'open') {
      held = [...held, id];
      setTimeout(() => (held = held.filter((h) => h !== id)), 700);
    }
    void ctx.run('entry.done', { date: ctx.today, id });
  }
  const doneCount = $derived(all.filter(({ entry }) => entry.state === 'done').length);
  const slots = $derived(doc ? top3Slots(doc).map(({ entry }) => entry.id) : []);
  const count = $derived(doc ? counts(doc) : { open: 0, logged: 0 });
  const day = $derived(dateOf(ctx.today));
  const dayName = $derived(`${day.toLocaleDateString('en-GB', { weekday: 'long' })}, ${day.toLocaleDateString('en-GB', { month: 'long' })}`);
  const hello = $derived(`${greeting(ctx.now)}, ${ctx.prefs.shared.name}`);
  // The day file's intention, or the rotating one from Settings.
  const line = $derived((doc && intention(doc)) || ctx.intentionFor(ctx.today));
</script>

<!-- Like every Home card (R4b, audit E1): the card or Open › opens its sheet (the page you saw last); the title is a label. -->
<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<section class="card" data-hit onclick={(event) => { if (!(event.target as HTMLElement).closest('button')) ctx.peek('journal'); }}>
  <div class="ribbon" aria-hidden="true"></div>
  <!-- The + is a Keycap diamond like every other key (audit R4c 10). -->
  <span class="add" data-surface="adding">
    <Diamond size={44} keycap tone="sky" title="Add to today" onclick={() => ctx.peek('journal', 'day', undefined, ADD_LINE)}>
      <Icon name="plus" size={16} weight="bold" />
    </Diamond>
  </span>

  <div class="head">
    <TitleTag text="Today" />
    <span class="date">
      <span class="num">{day.getDate()}</span>
      <span class="lines"><span class="day-name">{dayName}</span><span class="hello label-s">{hello}</span></span>
    </span>
  </div>
  {#if line}<p class="intention">{line}</p>{/if}

  {#if rows.length || doneCount}
    <div class="rows">
      {#each rows as { entry }, index (entry.id ?? index)}
        {@const rank = slots.indexOf(entry.id) + 1}
        <div class="slot" animate:flip={{ duration: 220 }} in:slide={{ duration: 220 }} out:slide={{ duration: 200 }}>
          <Row entry={{ ...entry, tag: undefined }} rank={rank || undefined} today={ctx.today} focused={focusedLabel(focusedUnder(ctx.day(ctx.today), entry.id))}
            ontoggle={() => tick(entry)} />
        </div>
      {/each}
      {#if doneCount}<p class="folded label-s"><Icon name="check" size={12} weight="bold" />{doneCount} done{rows.length ? '' : ' · every priority done'}</p>{/if}
    </div>
  {:else}
    <p class="empty body-s">{count.logged ? 'No Top 3 yet.' : 'Nothing logged yet.'}</p>
  {/if}

  <div class="foot">
    <span class="meta label-s">{count.open || count.logged ? `${count.open} open · ${count.logged} logged` : 'nothing logged yet'}</span>
    <button class="btn small quiet" onclick={() => ctx.peek('journal')}>Open ›</button>
  </div>
</section>


<style>
  /* One line per Top 3 row on the card; the sheet and the Book show the whole line. */
  .card { --row-lines: 1; }
  /* A clickable card answers the mouse (audit I8). */
  .card { transition: box-shadow var(--motion-fast); }
  .card:hover { box-shadow: var(--shadow-panel); } /* no transform: it would move fixed popovers inside the card */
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
  .add { position: absolute; top: 10px; right: 12px; }

  /* The add line slides out from under the card. */
  @keyframes slide { from { opacity: 0; transform: translateY(-8px); } }
  .folded { display: flex; align-items: center; gap: 6px; margin: 2px 0 0 10px; color: var(--done-text); }
</style>
