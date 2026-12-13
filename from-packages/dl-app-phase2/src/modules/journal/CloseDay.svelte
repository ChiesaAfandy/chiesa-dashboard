<script lang="ts">
  // Close the day, in four steps. Nothing is written until the last button;
  // then one command does it all, so one Undo takes it all back.
  //   1 What got done  2 How it felt  3 What is still open  4 Tomorrow's Top 3
  import type { OpenChoice, Top3Pick } from '../../core/commands/day';
  import { intention, log, top3 } from '../../core/format/day';
  import type { Entry, Mood } from '../../core/model';
  import type { RitualProps } from '../../core/modules';
  import { dayPhase } from '../../core/rules/day';
  import { addDays, shortDate } from '../../core/rules/time';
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
  const all = $derived(doc ? [...top3(doc), ...log(doc)].map(({ entry }) => entry) : []);
  const tasks = $derived(all.filter((e) => e.mark === 'task' && e.indent === 0));
  const done = $derived(tasks.filter((e) => e.state === 'done'));
  const open = $derived(tasks.filter((e) => e.state === 'open'));

  // Late = past the close window, or this is yesterday's page.
  const late = $derived(date < ctx.today || dayPhase(doc, ctx.now, ctx.clock) === 'late');

  let step = $state(1);
  let mood = $state<Mood | undefined>();
  let moodLine = $state('');
  let choices = $state<Record<string, OpenChoice>>({});
  let picks = $state<Array<Top3Pick & { label: string }>>([]);
  let picked = false;
  let newTop = $state('');
  let nextIntention = $state('');

  const choiceOf = (id: string): OpenChoice => choices[id] ?? 'tomorrow';

  // Tasks that will be on tomorrow's page: what is planned there plus what goes there now.
  const tomorrowDoc = $derived(ctx.day(tomorrow));
  const candidates = $derived([
    ...(tomorrowDoc ? [...top3(tomorrowDoc), ...log(tomorrowDoc)].map(({ entry }) => entry).filter((e) => e.mark === 'task' && e.state === 'open' && e.indent === 0) : []),
    ...open.filter((e) => choiceOf(e.id!) === 'tomorrow'),
  ]);
  const tomorrowHasIntention = $derived(!!tomorrowDoc && !!intention(tomorrowDoc));

  /** Step 4 opens with tomorrow's current Top 3, or the first carried tasks. */
  function startPicks() {
    if (picked) return;
    picked = true;
    const planned = tomorrowDoc ? top3(tomorrowDoc).map(({ entry }) => entry).filter((e) => e.state === 'open') : [];
    const first = planned.length ? planned : candidates.slice(0, 3);
    picks = first.slice(0, 3).map((e) => ({ id: e.id!, label: e.text }));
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

  const CHOICES: Array<{ key: OpenChoice; name: string }> = [
    { key: 'tomorrow', name: 'Tomorrow' },
    { key: 'future', name: 'Future' },
    { key: 'someday', name: 'Someday' },
    { key: 'drop', name: 'Drop' },
  ];
  const TITLES = ['What got done', 'How did it feel?', 'Still open', "Tomorrow's Top 3"];
</script>

<RitualPanel title="Close the day · {TITLES[step - 1]}" meta="{shortDate(date)}{late ? ' · late' : ''}" {step} steps={4} {late} onclose={ctx.close}>
  {#if step === 1}
    {#if done.length}
      <p class="lead body-s">{done.length} done. That counts.</p>
      <ul>
        {#each done as entry}<li><span class="tick"></span>{entry.text}</li>{/each}
      </ul>
    {:else}
      <p class="lead body-s">Nothing ticked off today. Some days are like that; the page is still kept.</p>
    {/if}
    {#if open.length}
      <p class="sub label-s">Finished one of these? Tick it now.</p>
      <ul>
        {#each open as entry}
          <li><button class="box" aria-label="Mark done" onclick={() => ctx.run('entry.done', { date, id: entry.id })}></button>{entry.text}</li>
        {/each}
      </ul>
    {/if}
  {:else if step === 2}
    <MoodPicker value={mood} onpick={(m) => (mood = m)} />
    <label class="field">
      <span class="label-m">On your mind <span class="opt">(optional)</span></span>
      <input class="body-m" bind:value={moodLine} placeholder="one line about today…" />
    </label>
  {:else if step === 3}
    {#if open.length}
      <p class="lead body-s">Where should these go? Nothing is lost: moving keeps the line here as “moved”.</p>
      {#each open as entry}
        <div class="choice">
          <span class="text">{entry.text}</span>
          <span class="pills">
            {#each CHOICES as option}
              <button class="pill label-s" class:on={choiceOf(entry.id!) === option.key}
                onclick={() => (choices[entry.id!] = option.key)}>{option.name}</button>
            {/each}
          </span>
        </div>
      {/each}
    {:else}
      <p class="lead body-s">Nothing left open. Clean page.</p>
    {/if}
  {:else}
    <p class="lead body-s">Pick up to three for {shortDate(tomorrow)}, in order.</p>
    <ol class="picks">
      {#each [0, 1, 2] as i}
        <li class:filled={picks[i]}>
          <b>{i + 1}</b>
          {#if picks[i]}
            <span>{picks[i].label}</span>
            <button aria-label="Take out" onclick={() => picks.splice(i, 1)}>×</button>
          {:else}
            <span class="free">empty</span>
          {/if}
        </li>
      {/each}
    </ol>
    {#if candidates.length}
      <p class="sub label-s">On tomorrow's page</p>
      <div class="cands">
        {#each candidates as entry}
          <button class="pill label-s" class:on={picks.some((p) => 'id' in p && p.id === entry.id)} onclick={() => togglePick(entry)}>{entry.text}</button>
        {/each}
      </div>
    {/if}
    <input class="body-m" bind:value={newTop} placeholder="or write a new one, Enter adds it…" disabled={picks.length >= 3}
      onkeydown={(event) => event.key === 'Enter' && addNew()} />
    {#if !tomorrowHasIntention}
      <label class="field">
        <span class="label-m">Tomorrow's intention <span class="opt">(optional, else the usual one)</span></span>
        <input class="body-m hand" bind:value={nextIntention} placeholder={ctx.intentionFor(tomorrow)} />
      </label>
    {/if}
  {/if}

  {#snippet footer()}
    {#if step > 1}<button onclick={() => (step -= 1)}>Back</button>{/if}
    {#if step < 4}
      <button class="primary" onclick={next}>Next ›</button>
    {:else}
      <button class="primary" onclick={finish}>Close the day</button>
    {/if}
  {/snippet}
</RitualPanel>

<style>
  .lead { margin: 0; color: var(--ink-primary); }
  .sub { margin: 4px 0 0; color: var(--ink-secondary); }
  ul { margin: 0; padding: 0; list-style: none; display: grid; gap: 6px; }
  li { display: flex; align-items: center; gap: 12px; font: 500 15px/1.3 var(--font-text); }
  .tick { width: 10px; height: 10px; transform: rotate(45deg); background: var(--line-strong); border-radius: 2px; flex: none; }
  .box { width: 13px; height: 13px; flex: none; padding: 0; transform: rotate(45deg); border: 1.5px solid var(--ink-primary); border-radius: 2px; background: none; cursor: pointer; }
  .box:hover { background: var(--ritual-soft); border-color: var(--ritual-purple); }
  .field { display: grid; gap: 6px; }
  .opt { color: var(--ink-secondary); font-weight: 500; }
  input { height: 38px; padding: 0 12px; border: 1px solid var(--line-default); border-radius: var(--radius-row); background: var(--bg-surface); user-select: text; }
  input:focus-visible { border-color: var(--ritual-purple); box-shadow: 0 0 0 3px var(--ritual-soft); }
  input.hand { font: 400 18px var(--font-hand); }
  .choice { display: flex; align-items: center; gap: 12px; padding: 6px 0; border-bottom: 1px solid var(--journal-divider); }
  .choice .text { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font: 500 15px var(--font-text); }
  .pills, .cands { display: flex; gap: 4px; flex-wrap: wrap; }
  .pill { padding: 4px 10px; border: 1px solid var(--line-default); border-radius: 14px; background: var(--bg-surface); cursor: pointer; font-weight: 700; color: var(--ink-secondary); }
  .pill:hover { border-color: var(--ritual-purple); }
  .pill.on { color: var(--ink-on-fill); background: var(--ritual-purple); border-color: var(--ritual-purple); }
  .picks { margin: 0; padding: 0; list-style: none; display: grid; gap: 6px; }
  .picks li { height: 40px; padding: 0 10px 0 14px; border: 1px dashed var(--line-default); border-radius: var(--radius-row); }
  .picks li.filled { border: 1px solid var(--ritual-purple); background: var(--ritual-soft); }
  .picks b { color: var(--ritual-deep); }
  .picks span { flex: 1; }
  .picks .free { color: var(--ink-placeholder); }
  .picks button { border: none; background: none; cursor: pointer; font-size: 18px; color: var(--ink-secondary); }
</style>
