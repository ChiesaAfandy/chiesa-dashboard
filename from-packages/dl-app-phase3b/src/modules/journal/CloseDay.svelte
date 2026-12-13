<script lang="ts">
  // Close the day (Figma "Close day · 1–4"), four short steps. Nothing is
  // written until the last button; then one command does it all, so one Undo
  // takes it all back.
  //   1 Done today  2 On your mind (+ mood)  3 Still open  4 Tomorrow's Top 3
  import type { OpenChoice, Top3Pick } from '../../core/commands/day';
  import { intention, log, top3 } from '../../core/format/day';
  import type { Entry, Mood } from '../../core/model';
  import type { RitualProps } from '../../core/modules';
  import { dayPhase } from '../../core/rules/day';
  import { addDays, fileTime, shortDate } from '../../core/rules/time';
  import MoodPicker from '../../journal/MoodPicker.svelte';
  import RitualPanel from '../../ui/RitualPanel.svelte';

  let { ctx, date: given }: RitualProps = $props();

  const date = $derived(given ?? ctx.today);
  const tomorrow = $derived(addDays(date, 1));
  $effect(() => {
    void ctx.ensureDay(date);
    void ctx.ensureDay(tomorrow);
  });

  const doc = $derived(ctx.day(date));
  const all = $derived(doc ? [...top3(doc), ...log(doc)].map(({ entry }) => entry).filter((e) => e.indent === 0) : []);
  const done = $derived(all.filter((e) => (e.mark === 'task' && e.state === 'done') || e.mark === 'event'));
  const open = $derived(all.filter((e) => e.mark === 'task' && e.state === 'open'));
  const counts = $derived({
    events: all.filter((e) => e.mark === 'event').length,
    notes: all.filter((e) => e.mark === 'note').length,
    moods: all.filter((e) => e.mark === 'mood').length,
  });

  const yesterday = $derived(date < ctx.today);
  const late = $derived(yesterday || dayPhase(doc, ctx.now, ctx.clock) === 'late');

  let step = $state(1);
  let mood = $state<Mood | undefined>();
  let moodLine = $state('');
  let choices = $state<Record<string, OpenChoice>>({});
  let picks = $state<Array<Top3Pick & { label: string }>>([]);
  let picked = false;
  let newTop = $state('');
  let nextIntention = $state('');

  const choiceOf = (id: string): OpenChoice => choices[id] ?? 'tomorrow';
  const tomorrowDoc = $derived(ctx.day(tomorrow));
  /** Tasks that will be on tomorrow's page: what is planned there plus what goes there now. */
  const candidates = $derived([
    ...(tomorrowDoc ? [...top3(tomorrowDoc), ...log(tomorrowDoc)].map(({ entry }) => entry).filter((e) => e.mark === 'task' && e.state === 'open' && e.indent === 0) : []),
    ...open.filter((e) => choiceOf(e.id!) === 'tomorrow'),
  ]);
  const usualIntention = $derived((tomorrowDoc && intention(tomorrowDoc)) || ctx.intentionFor(tomorrow));

  function startPicks() {
    if (picked) return;
    picked = true;
    const planned = tomorrowDoc ? top3(tomorrowDoc).map(({ entry }) => entry).filter((e) => e.state === 'open') : [];
    picks = (planned.length ? planned : candidates).slice(0, 3).map((e) => ({ id: e.id!, label: e.text }));
  }
  function togglePick(entry: Entry) {
    const at = picks.findIndex((p) => 'id' in p && p.id === entry.id);
    if (at >= 0) picks.splice(at, 1);
    else if (picks.length < 3) picks.push({ id: entry.id!, label: entry.text });
  }
  function addNew() {
    const text = newTop.trim();
    if (!text || picks.length >= 3) return;
    picks.push({ text, label: text });
    newTop = '';
  }
  function next() {
    if (step === 3) startPicks();
    step += 1;
  }
  async function finish() {
    await ctx.run('day.close', {
      date,
      mood,
      moodLine,
      choices: Object.fromEntries(open.map((e) => [e.id!, choiceOf(e.id!)])),
      top3: picks.map((p) => ('id' in p ? { id: p.id } : { text: p.text })),
      intention: nextIntention.trim() || undefined,
    });
    ctx.close();
  }

  const STEPS = ['Done today', 'On your mind', 'Still open', 'Tomorrow'];
  const CHOICES: Array<{ key: OpenChoice; name: string }> = [
    { key: 'tomorrow', name: '› tomorrow' },
    { key: 'future', name: 'future' },
    { key: 'someday', name: 'someday' },
    { key: 'drop', name: 'drop' },
  ];
  const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;
  const day = $derived(shortDate(date).replace(/ \w+$/, ''));
</script>

<RitualPanel title={yesterday ? 'Close yesterday' : 'Close the day'} icon="☾"
  meta={yesterday ? `${day} · still open` : `${day} · ${fileTime(ctx.now)}`} {step} steps={STEPS} {late} onclose={ctx.close}>
  {#if step === 1}
    <h3>{done.length ? `You finished ${plural(done.length, 'thing')}${yesterday ? ` on ${day}` : ''}` : 'Nothing ticked off today'}</h3>
    {#if done.length}
      <ul class="two">
        {#each done.slice(0, 6) as entry}<li><i></i>{entry.text}</li>{/each}
      </ul>
    {/if}
    {#if open.length}
      <p class="note">Finished one of the open ones? Tick it here:
        {#each open.slice(0, 3) as entry, i}<button class="tick" onclick={() => ctx.run('entry.done', { date, id: entry.id })}>{entry.text}</button>{i < Math.min(3, open.length) - 1 ? ' · ' : ''}{/each}{open.length > 3 ? ' …' : ''}
      </p>
    {/if}
    <p class="note">{plural(counts.events, 'event')} · {plural(counts.notes, 'note')} · {plural(counts.moods, 'mood')}</p>
    <p class="hand">{yesterday ? 'A day closed late is still a day closed.' : 'Showing up counts. Even a quiet day is a logged day.'}</p>
  {:else if step === 2}
    <h3>Anything on your mind? <small>optional</small></h3>
    <input class="mind" bind:value={moodLine} placeholder="= one line about today…" />
    <p class="note">Saved as = on {yesterday ? day : 'today'}.</p>
    <div class="moodrow"><span class="note">Mood</span><MoodPicker value={mood} onpick={(m) => (mood = m)} /></div>
  {:else if step === 3}
    {#if open.length}
      <h3>{plural(open.length, 'thing')} {open.length === 1 ? 'is' : 'are'} still open. Where should they go?</h3>
      {#each open as entry (entry.id)}
        <div class="choice">
          <i class="d"></i>
          <span class="text">{entry.text}</span>
          {#if entry.moved && entry.moved >= 3}<span class="moved">moved {entry.moved}×</span>{/if}
          <span class="choices">
            {#each CHOICES as option}
              <button class:on={choiceOf(entry.id!) === option.key} onclick={() => (choices[entry.id!] = option.key)}>{option.name}</button>
            {/each}
          </span>
        </div>
      {/each}
      <p class="note">Moving keeps history: the original stays on {yesterday ? day : 'today'}, marked ›.</p>
    {:else}
      <h3>Nothing left open. Clean page.</h3>
    {/if}
  {:else}
    <h3>Tomorrow's top 3 <small>{shortDate(tomorrow).replace(/ \w+$/, '')}</small></h3>
    <ol class="picks">
      {#each [0, 1, 2] as i}
        {#if picks[i]}
          <li class="filled"><b>{i + 1}</b><span>{picks[i].label}</span><button aria-label="Take out" onclick={() => picks.splice(i, 1)}>×</button></li>
        {:else if i === picks.length}
          <li class="empty"><b>{i + 1}</b><input bind:value={newTop} placeholder="type one, or pick from what's still open" onkeydown={(e) => e.key === 'Enter' && addNew()} /></li>
        {/if}
      {/each}
    </ol>
    {#if candidates.length && picks.length < 3}
      <p class="note">Pick:
        {#each candidates.filter((c) => !picks.some((p) => 'id' in p && p.id === c.id)) as entry, i}<button class="tick" onclick={() => togglePick(entry)}>{entry.text}</button>{' · '}{/each}
      </p>
    {/if}
    <input class="hand intention" bind:value={nextIntention} placeholder={usualIntention} aria-label="Tomorrow's intention" />
  {/if}

  {#snippet footer()}
    <button class="quiet" onclick={ctx.close}>Not now</button>
    <span class="link" aria-disabled="true" title="The Full page arrives in Phase 5">Open the full page ›</span>
    <span class="spacer"></span>
    {#if step > 1}<button class="quiet" onclick={() => (step -= 1)}>‹ Back</button>{/if}
    {#if step < 4}
      <button class="next" onclick={next}>Next <i><b>›</b></i></button>
    {:else}
      <button class="next" onclick={finish}>{yesterday ? 'Close yesterday' : 'Close the day'} <i><b>✓</b></i></button>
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
  .picks b { width: 16px; height: 16px; display: grid; place-items: center; font: 700 10px var(--font-text); color: var(--ink-on-fill); position: relative; }
  .picks b::before { content: ''; position: absolute; inset: 2px; transform: rotate(45deg); background: var(--ritual-purple); border-radius: 2px; z-index: -1; }
  .picks .empty b { color: var(--ritual-deep); }
  .picks .empty b::before { background: none; border: 1px solid var(--ritual-purple); }
  .picks span { flex: 1; }
  .picks button { border: none; background: none; cursor: pointer; font-size: 16px; color: var(--ink-secondary); }
  .picks input { flex: 1; height: 100%; border: none; background: none; outline: none; font: 500 14px var(--font-text); user-select: text; }
  .intention { height: 30px; border: none; border-bottom: 1px dashed var(--line-default); background: none; outline: none; user-select: text; }
</style>
