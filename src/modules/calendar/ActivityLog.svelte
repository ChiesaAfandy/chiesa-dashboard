<script lang="ts">
  import { showTime } from '../../core/rules/showtime.svelte';
  import Icon from '../../ui/Icon.svelte';
  // The action log as you read it (Figma 121): a header per day (✓ when it
  // was closed), then one sentence per action, newest first: the time, a
  // small sign, "Finished **Room cleanup**", where it happened, its tag.
  // "What matters" hides the small changes (edits, unticks, tags).
  import { actionDay, actionTime, sentence, whereName, type Action, type ActionKind } from '../../core/activity';
  import { longDate } from '../../core/rules/time';
  import Tag from '../../ui/Tag.svelte';
  import DateMark from './DateMark.svelte';
  import { LOG_GROUPS as GROUPS } from './items';

  let {
    actions,
    dates,
    today,
    dayStartsAt,
    closed = [],
    everything = false,
    show,
    query = '',
    compact = false,
    onopen,
  }: {
    actions: Action[];
    /** The days to show, newest first. */
    dates: string[];
    today: string;
    dayStartsAt: string;
    closed?: string[];
    everything?: boolean;
    /** Only these groups (see GROUPS); missing = all. */
    show?: string[];
    query?: string;
    compact?: boolean;
    onopen?: (action: Action, day: string) => void;
  } = $props();

  const SIGN: Partial<Record<ActionKind, [string, string]>> = {
    done: ['check', 'done'], routine: ['check', 'done'], cancelled: ['x', 'small'], added: ['plus', 'add'], moved: ['caret-right', 'moved'], archived: ['folder-open', 'moved'],
    focus: ['timer', 'focus'], closed: ['moon-stars', 'ritual'], ritual: ['moon-stars', 'ritual'], mood: ['smiley', 'mood'], mind: ['note-pencil', 'mood'], top: ['number-circle-one', 'top'],
  };
  const kindsShown = $derived(show ? new Set(show.flatMap((g) => GROUPS[g] ?? [])) : null);

  const words = (a: Action) => sentence(a).map(([s]) => s).join('').toLowerCase();
  const byDay = $derived.by(() => {
    const q = query.trim().toLowerCase();
    return dates.map((date) => {
      const all = actions.filter((a) => actionDay(a, dayStartsAt) === date);
      const rows = all
        .filter((a) => (everything ? true : a.matters))
        .filter((a) => !kindsShown || !a.matters || kindsShown.has(a.kind))
        .filter((a) => !q || words(a).includes(q) || (a.tag ?? '').includes(q))
        .reverse();
      const closedAt = [...all].reverse().find((a) => a.kind === 'closed');
      return { date, rows, matters: all.filter((a) => a.matters).length, total: all.length, closedAt };
    });
  });
</script>

<div class="log" class:compact>
  {#each byDay as day (day.date)}
    {#if day.rows.length || dates.length === 1}
      <div class="day">
        <DateMark num={Number(day.date.slice(8))} today={day.date === today} closed={closed.includes(day.date)} size={compact ? 26 : 30} />
        <b>{longDate(day.date).replace(/ \d{4}$/, '')}</b>
        <span class="meta">{day.date === today ? 'today · ' : ''}{day.matters} that matter, {day.total} in all</span>
        {#if day.closedAt}<span class="closed"><Icon name="check" size={12} weight="bold" /> Day closed at {showTime(actionTime(day.closedAt))}</span>{/if}
      </div>
      {#each day.rows as a, i (a.at + i)}
        {@const sign = SIGN[a.kind] ?? ['pencil-simple', 'small']}
        <button class="row" class:small={!a.matters} onclick={() => onopen?.(a, day.date)}>
          <span class="time">{showTime(actionTime(a))}</span>
          <span class="sign {sign[1]}"><Icon name={sign[0]} size={13} weight="bold" /></span>
          <span class="text">{#each sentence(a) as [part, bold]}{#if bold}<strong>{part}</strong>{:else}{part}{/if}{/each}</span>
          {#if !compact && a.where}<span class="where">{whereName(a.where, today)}</span>{/if}
          {#if a.tag}<Tag tag={a.tag} faint />{/if}
        </button>
      {:else}
        <p class="empty">{day.date === today ? 'Nothing yet today.' : 'Nothing here.'}</p>
      {/each}
    {/if}
  {:else}
    <p class="empty">Nothing in the log yet.</p>
  {/each}
</div>

<style>
  .log { display: flex; flex-direction: column; }
  .day { position: sticky; top: 0; z-index: 1; display: flex; align-items: center; gap: 10px; min-height: 52px; padding: 0 24px 0 18px; background: var(--surface-muted); border-top: 1px solid var(--line-soft); border-bottom: 1px solid var(--line-soft); }
  .compact .day { min-height: 44px; padding: 0 12px 0 8px; }
  .day b { font: 500 20px var(--font-title); }
  .compact .day b { font-size: 17px; }
  .meta { font: 500 var(--type-label) var(--font-text); color: var(--ink-secondary); }
  .closed { margin-left: auto; padding: 4px 12px; border-radius: 13px; background: var(--ritual-soft); font: 800 var(--type-label) var(--font-text); color: var(--ritual-deep); }
  .row { display: flex; align-items: center; gap: 14px; min-height: 42px; padding: 0 24px 0 28px; border: none; background: none; cursor: pointer; text-align: left; font: inherit; color: inherit; }
  .compact .row { gap: 10px; min-height: 36px; padding: 0 12px; }
  .row:hover { background: var(--accent-sky-soft); }
  .time { min-width: 66px; flex: none; white-space: nowrap; font: 600 14px var(--font-text); color: var(--ink-secondary); } /* "1.40 PM" on one line (9 Dec: it wrapped) */
  .sign { flex: none; display: grid; place-items: center; width: 28px; height: 28px; border-radius: 50%; font: 900 14px/1 var(--font-text); }
  .compact .sign { width: 24px; height: 24px; font-size: var(--type-label); }
  .sign.done { background: color-mix(in srgb, var(--done) 14%, transparent); color: var(--done-text); }
  .sign.add { background: var(--accent-sky-soft); color: var(--accent-sky-deep); }
  .sign.moved { background: color-mix(in srgb, var(--special-gold) 16%, transparent); color: var(--moved-text); }
  .sign.focus { background: var(--ritual-soft); color: var(--ritual-purple); }
  .sign.ritual { background: var(--ritual-soft); color: var(--ritual-deep); }
  .sign.mood { background: color-mix(in srgb, var(--journal-mood) 12%, transparent); color: var(--journal-mood); }
  .sign.top { background: color-mix(in srgb, var(--shadow-tint) 10%, transparent); color: var(--ink-primary); }
  .sign.small { background: var(--line-soft); color: var(--ink-secondary); }
  .text { flex: 1; min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; font: 500 16px var(--font-text); color: var(--ink-primary); }
  .compact .text { font-size: 14px; }
  .text strong { font-weight: 800; }
  .small .text { color: var(--ink-secondary); }
  .where { flex: none; font: 500 var(--type-label) var(--font-text); color: var(--ink-placeholder); }
  .empty { margin: 10px 28px 14px; font: 500 14px var(--font-text); color: var(--ink-placeholder); }
</style>
