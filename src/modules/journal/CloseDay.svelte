<script lang="ts">
  import Icon from '../../ui/Icon.svelte';
  // Close the day in the Panel (Figma "Close day · 1–4"), four short steps.
  // The draft (closeDay.svelte.ts) is shared with the Full page spread.
  //   1 Done today  2 On your mind (+ mood)  3 Still open  4 Tomorrow's Top 3
  import { untrack } from 'svelte';
  import type { RitualProps } from '../../core/modules';
  import { fileTime, shortDate } from '../../core/rules/time';
  import MoodPicker from './parts/MoodPicker.svelte';
  import RitualPanel from '../../ui/RitualPanel.svelte';
  import { CHOICES, closeDayDraft, plural } from './closeDayDraft.svelte';

  let { ctx, date: given }: RitualProps = $props();

  const d = closeDayDraft(untrack(() => ctx), () => given ?? ctx.today);
  $effect(() => d.load());
  const s = d.state;

  let step = $state(1);
  function next() {
    if (step === 3) d.startPicks();
    step += 1;
  }
  function openBook() {
    d.carry();
    ctx.openFull('day', d.date, 'closeDay');
  }

  const STEPS = ['Done today', 'On your mind', 'Still open', 'Tomorrow'];
  const day = $derived(shortDate(d.date).replace(/ \w+$/, ''));
</script>

<RitualPanel title={d.yesterday ? 'Close yesterday' : 'Close the day'} icon="moon-stars"
  meta={d.yesterday ? `${day} · still open` : `${day} · ${fileTime(ctx.now)}`} {step} steps={STEPS} late={d.late} onclose={() => ctx.close()}>
  {#if step === 1}
    <h3>{d.done.length ? `You finished ${plural(d.done.length, 'thing')}${d.yesterday ? ` on ${day}` : ''}` : 'Nothing ticked off today'}</h3>
    {#if d.done.length}
      <ul class="two">
        {#each d.done.slice(0, 6) as entry}<li><i></i>{entry.text}</li>{/each}
      </ul>
    {/if}
    {#if d.open.length}
      <p class="note">Finished one of the open ones? Tick it here:
        {#each d.open.slice(0, 3) as entry, i}<button class="tick" onclick={() => ctx.run('entry.done', { date: d.date, id: entry.id })}>{entry.text}</button>{i < Math.min(3, d.open.length) - 1 ? ' · ' : ''}{/each}{d.open.length > 3 ? ' …' : ''}
      </p>
    {/if}
    <p class="note">{plural(d.counts.events, 'event')} · {plural(d.counts.notes, 'note')} · {plural(d.counts.moods, 'mood')}</p>
    <p class="hand">{d.yesterday ? 'A day closed late is still a day closed.' : 'Showing up counts. Even a quiet day is a logged day.'}</p>
  {:else if step === 2}
    <h3>Anything on your mind? <small>optional</small></h3>
    <input class="mind" bind:value={s.moodLine} placeholder="= one line about today…" />
    <p class="note">Saved as = on {d.yesterday ? day : 'today'}.</p>
    <div class="moodrow"><span class="note">Mood</span><MoodPicker value={s.mood} onpick={(m) => (s.mood = m)} /></div>
  {:else if step === 3}
    {#if d.open.length}
      <h3>{plural(d.open.length, 'thing')} {d.open.length === 1 ? 'is' : 'are'} still open. Where should they go?</h3>
      {#each d.open as entry (entry.id)}
        <div class="choice">
          <i class="d"></i>
          <span class="text">{entry.text}</span>
          {#if entry.moved && entry.moved >= 3}<span class="moved">moved {entry.moved}×</span>{/if}
          <span class="choices">
            {#each CHOICES as option}
              <button class:on={d.choiceOf(entry.id!) === option.key} onclick={() => (s.choices[entry.id!] = option.key)}>{option.name}</button>
            {/each}
          </span>
        </div>
      {/each}
      <p class="note">Moving keeps history: the original stays on {d.yesterday ? day : 'today'}, marked ›.</p>
    {:else}
      <h3>Nothing left open. Clean page.</h3>
    {/if}
  {:else}
    <h3>Tomorrow's top 3 <small>{shortDate(d.tomorrow).replace(/ \w+$/, '')}</small></h3>
    <ol class="picks">
      {#each [0, 1, 2] as i}
        {#if s.picks[i]}
          <li class="filled"><b>{i + 1}</b><span>{s.picks[i].label}</span><button aria-label="Take out" onclick={() => s.picks.splice(i, 1)}>×</button></li>
        {:else if i === s.picks.length}
          <li class="empty"><b>{i + 1}</b><input bind:value={s.newTop} placeholder="type one, or pick from what's still open" onkeydown={(e) => e.key === 'Enter' && d.addNew()} /></li>
        {/if}
      {/each}
    </ol>
    {#if d.candidates.length && s.picks.length < 3}
      <p class="note">Pick:
        {#each d.candidates.filter((c) => !s.picks.some((p) => 'id' in p && p.id === c.id)) as entry}<button class="tick" onclick={() => d.togglePick(entry)}>{entry.text}</button>{' · '}{/each}
      </p>
    {/if}
    <input class="hand intention" bind:value={s.nextIntention} placeholder={d.usualIntention} aria-label="Tomorrow's intention" />
  {/if}

  {#snippet footer()}
    <button class="btn small" onclick={() => ctx.close()}>Not now</button>
    <button class="btn small quiet" onclick={openBook}>Open the full page ›</button>
    <span class="spacer"></span>
    {#if step > 1}<button class="btn small" onclick={() => (step -= 1)}>‹ Back</button>{/if}
    {#if step < 4}
      <button class="btn main" onclick={next}>Next ›</button>
    {:else}
      <button class="btn main" onclick={d.finish}><Icon name="check" size={14} weight="bold" />{d.yesterday ? 'Close yesterday' : 'Close the day'}</button>
    {/if}
  {/snippet}
</RitualPanel>

<style>
  .two { margin: 0; padding: 0; list-style: none; display: grid; grid-template-columns: 1fr 1fr; gap: 8px 24px; }
  .two li { display: flex; align-items: center; gap: 12px; font: 500 15px var(--font-text); min-width: 0; }
  .two i { width: 7px; height: 7px; flex: none; transform: rotate(45deg); background: var(--ritual-purple); border-radius: 1px; }
  :global(.late) .two i { background: var(--signal-red); }
  .tick { padding: 0; border: none; background: none; cursor: pointer; font: inherit; color: var(--ritual-deep); text-decoration: underline; text-underline-offset: 2px; }
  .mind { height: 44px; padding: 0 14px; border: 1.5px solid var(--ritual-purple); border-radius: 10px; background: var(--bg-surface); font: 400 18px var(--font-hand); user-select: text; }
  .mind:focus-visible { box-shadow: 0 0 0 3px var(--ritual-soft); }
  .moodrow { display: flex; align-items: center; gap: 16px; }
  .moodrow :global(.moods) { flex: 1; max-width: 340px; }
  .choice { display: flex; align-items: center; gap: 12px; min-height: 30px; }
  .d { width: 8px; height: 8px; flex: none; transform: rotate(45deg); border: 1.5px solid var(--ink-primary); border-radius: 1.5px; margin: 0 2px; }
  .text { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font: 500 15px var(--font-text); }
  .moved { font: 600 12px var(--font-text); color: var(--signal-red); }
  .picks { margin: 0; padding: 0; list-style: none; display: grid; gap: 6px; }
  .picks li { isolation: isolate; display: flex; align-items: center; gap: 12px; height: 30px; padding: 0 10px; border-radius: var(--radius-row); font: 500 15px var(--font-text); }
  .picks .filled { background: var(--ritual-soft); }
  .picks .empty { border: 1px dashed var(--line-default); }
  .picks b { width: 16px; height: 16px; display: grid; place-items: center; font: 700 12px var(--font-text); color: var(--ink-on-fill); position: relative; }
  .picks b::before { content: ''; position: absolute; inset: 2px; transform: rotate(45deg); background: var(--ritual-purple); border-radius: 2px; z-index: -1; }
  .picks .empty b { color: var(--ritual-deep); }
  .picks .empty b::before { background: none; border: 1px solid var(--ritual-purple); }
  .picks span { flex: 1; }
  .picks button { border: none; background: none; cursor: pointer; font-size: 16px; color: var(--ink-secondary); }
  .picks input { flex: 1; height: 100%; border: none; background: none; outline: none; font: 500 14px var(--font-text); user-select: text; }
  .intention { height: 30px; border: none; border-bottom: 1px dashed var(--line-default); background: none; outline: none; user-select: text; }
</style>
