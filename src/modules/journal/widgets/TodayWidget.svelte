<script lang="ts">
  import { showTime } from '../../../core/rules/showtime.svelte';
  import Icon from '../../../ui/Icon.svelte';
  // The Today widget (Book, Month and Future pages): today's Top 3 with a
  // tick each, and the next thing with a time.
  import { counts, top3Slots } from '../../../core/format/day';
  import type { PageProps } from '../../../core/modules';
  import { shortDate } from '../../../core/rules/time';
  import { buildTimeline } from '../parts/timeline';
  import WidgetCard from '../parts/WidgetCard.svelte';
  import Tag from '../../../ui/Tag.svelte';

  let { ctx }: PageProps = $props();
  const doc = $derived(ctx.day(ctx.today));
  const slots = $derived(doc ? top3Slots(doc).slice(0, 3) : []);
  const next = $derived(buildTimeline(doc, ctx.now, ctx.clock).find((i) => i.soon));
  const c = $derived(doc ? counts(doc) : { open: 0, logged: 0 });
</script>

<WidgetCard icon="sun" title="Today" note="{shortDate(ctx.today).replace(/ \w+$/, '')} · {c.open} open · {c.logged} logged">
  {#each slots as { entry }, i (entry.id)}
    <div class="row">
      <span class="rank"><i></i><b>{i + 1}</b></span>
      <span class="text" class:done={entry.state === 'done'}>{entry.text}</span>
      {#if entry.tag && entry.tag !== 'me'}<Tag tag={entry.tag} />{/if}
      <button class="tick" class:done={entry.state === 'done'} onclick={() => ctx.run('entry.done', { date: ctx.today, id: entry.id })} aria-label="Done"></button>
    </div>
  {:else}
    <p class="none">No Top 3 today yet.</p>
  {/each}
  {#if next}<div class="row next"><span class="rank clock"><Icon name="clock" size={16} weight="bold" /></span><span class="text">Next · {showTime(next.time)} {next.text}</span><span class="soon">{next.soon}</span></div>{/if}
</WidgetCard>

<style>
  .row { display: flex; align-items: center; gap: 12px; min-height: 44px; font: 500 14px var(--font-text); }
  .rank { position: relative; width: 24px; height: 24px; display: grid; place-items: center; flex: none; }
  .rank i { position: absolute; inset: 4px; transform: rotate(45deg); border: 1px solid var(--line-default); border-radius: 3px; background: var(--bg-surface); }
  .rank b { position: relative; font: 600 12px var(--font-text); color: var(--ink-secondary); }
  .clock { color: var(--ink-secondary); }
  .text { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .text.done { color: var(--ink-placeholder); }
  .soon { font: 600 12px var(--font-text); color: var(--accent-sky-deep); }
  .tick { position: relative; width: 32px; height: 32px; padding: 0; border: none; background: none; cursor: pointer; flex: none; }
  .tick::before { content: ''; position: absolute; inset: 5px; transform: rotate(45deg); border: 1.3px solid var(--line-default); border-radius: 3px; background: var(--bg-surface); }
  .tick.done::before { background: var(--accent-sky); border-color: var(--accent-sky); }
  .none { margin: 6px 0; font: 500 13px var(--font-text); color: var(--ink-secondary); }
</style>
