<script lang="ts">
  import Icon from '../../ui/Icon.svelte';
  // Close the day as one Book spread (Figma "Close the day · full page"):
  // all four parts at once. Left: 1 Done today, 2 On my mind + mood. Right:
  // 3 Still open, 4 Tomorrow's top 3 and the intention. The big purple
  // diamond closes the day; "Later" goes back to the Day page.
  import { untrack } from 'svelte';
  import type { RitualProps } from '../../core/modules';
  import { fileTime, longDate, shortDate } from '../../core/rules/time';
  import BookHead from './parts/BookHead.svelte';
  import MoodPicker from './parts/MoodPicker.svelte';
  import { CHOICES, closeDayDraft, plural } from './closeDayDraft.svelte';

  let { ctx, date: given }: RitualProps = $props();
  const d = closeDayDraft(untrack(() => ctx), () => given ?? ctx.today);
  const s = d.state;
  $effect(() => d.load());
  $effect(() => {
    if (d.doc && !s.picked) d.startPicks();
  });
  const day = $derived(shortDate(d.date).replace(/ \w+$/, ''));
</script>

<div class="book-page" class:late={d.late}>
  <div class="left">
    <BookHead tag={d.yesterday ? 'Close yesterday' : 'Close the day'} tone="ritual" title={longDate(d.date)}
      meta="{fileTime(ctx.now)} · about 2 minutes · nothing here is final" />
    <h3><b>1</b> Done today</h3>
    <ul>
      {#each d.done.slice(0, 6) as entry}<li><i></i>{entry.text}</li>{:else}<li class="none">Nothing ticked off. The page is still kept.</li>{/each}
    </ul>
    <p class="note">{plural(d.counts.events, 'event')} · {plural(d.counts.notes, 'note')} · {plural(d.counts.moods, 'mood')}</p>
    <h3><b>2</b> On my mind</h3>
    <textarea bind:value={s.moodLine} placeholder="= one line about {d.yesterday ? day : 'today'}…" rows="2"></textarea>
    <div class="mood"><span class="note">Mood</span><MoodPicker value={s.mood} onpick={(m) => (s.mood = m)} /></div>
  </div>

  <div class="right">
    <h3><b>3</b> Still open</h3>
    {#each d.open as entry (entry.id)}
      <div class="open">
        <p><i class="dia"></i>{entry.text}{#if entry.moved && entry.moved >= 3}<span class="moved">moved {entry.moved}×</span>{/if}</p>
        <span class="choices">
          {#each CHOICES as option}
            <button class:on={d.choiceOf(entry.id!) === option.key} onclick={() => (s.choices[entry.id!] = option.key)}>{option.name}</button>
          {/each}
        </span>
      </div>
    {:else}
      <p class="note">Nothing left open. Clean page.</p>
    {/each}
    <h3><b>4</b> Tomorrow's top 3</h3>
    <ol class="picks">
      {#each [0, 1, 2] as i}
        {#if s.picks[i]}
          <li class="filled"><b>{i + 1}</b><span>{s.picks[i].label}</span><button aria-label="Take out" onclick={() => s.picks.splice(i, 1)}>×</button></li>
        {:else if i === s.picks.length}
          <li class="empty"><b>{i + 1}</b><input bind:value={s.newTop} placeholder="type one, or pick from what's open" onkeydown={(e) => e.key === 'Enter' && d.addNew()} /></li>
        {/if}
      {/each}
    </ol>
    {#if s.picks.length < 3 && d.candidates.length}
      <p class="note">Pick: {#each d.candidates.filter((c) => !s.picks.some((p) => 'id' in p && p.id === c.id)) as entry}<button class="tick" onclick={() => d.togglePick(entry)}>{entry.text}</button>{' · '}{/each}</p>
    {/if}
    <h3 class="plain">Your intention</h3>
    <input class="intention" bind:value={s.nextIntention} placeholder={d.usualIntention} aria-label="Tomorrow's intention" />

    <button class="later" onclick={() => ctx.close()}><span>Later</span></button>
    <button class="done" onclick={d.finish}><span><Icon name="check" size={16} weight="bold" />{d.yesterday ? 'Close yesterday' : 'Close the day'}</span></button>
  </div>
</div>

<style>
  .book-page { display: contents; --tone: var(--ritual-purple); --deep: var(--ritual-deep); }
  .late { --tone: var(--signal-red); --deep: var(--signal-red); }
  h3 { display: flex; align-items: center; gap: 8px; margin: 14px 0 6px; font: 700 13px var(--font-text); color: var(--deep); }
  h3 b { font-weight: 700; }
  h3.plain { margin-top: 18px; }
  ul { margin: 0; padding: 0; list-style: none; display: grid; gap: 8px; }
  li { display: flex; align-items: center; gap: 14px; font: 500 17px var(--font-text); }
  li i { width: 8px; height: 8px; transform: rotate(45deg); background: var(--tone); border-radius: 1.5px; margin-left: 8px; }
  li.none { color: var(--ink-secondary); font-size: 15px; }
  .note { margin: 8px 0 4px; font: 500 12px/1.5 var(--font-text); color: var(--ink-secondary); }
  textarea { padding: 12px 16px; resize: none; border: 1px solid var(--line-default); border-radius: 12px; background: var(--bg-surface); font: 400 19px/1.5 var(--font-hand); color: var(--ink-primary); user-select: text; }
  textarea:focus-visible { border-color: var(--tone); }
  .mood { display: flex; align-items: center; gap: 16px; margin-top: 10px; }
  .mood :global(.moods) { flex: 1; max-width: 330px; }
  .open { margin-bottom: 6px; }
  .open p { display: flex; align-items: center; gap: 12px; margin: 0; font: 500 16px var(--font-text); }
  .dia { width: 8px; height: 8px; transform: rotate(45deg); border: 1.5px solid var(--ink-primary); border-radius: 1.5px; margin-left: 4px; }
  .moved { font: 600 12px var(--font-text); color: var(--signal-red); }
  .choices { display: flex; gap: 14px; margin: 2px 0 0 26px; }
  .choices button { padding: 0 0 2px; border: none; border-bottom: 2px solid transparent; background: none; cursor: pointer; font: 500 12px var(--font-text); color: var(--ink-secondary); }
  .choices button.on { color: var(--deep); font-weight: 700; border-bottom-color: var(--tone); }
  .picks { margin: 0; padding: 0; list-style: none; display: grid; gap: 8px; width: 470px; }
  .picks li { isolation: isolate; height: 40px; padding: 0 12px; gap: 14px; border-radius: 10px; font-size: 17px; }
  .picks .filled { background: var(--ritual-soft); }
  .picks .empty { border: 1px dashed var(--line-default); }
  .picks b { position: relative; width: 18px; height: 18px; display: grid; place-items: center; font: 700 12px var(--font-text); color: var(--ink-on-fill); }
  .picks b::before { content: ''; position: absolute; inset: 2px; transform: rotate(45deg); background: var(--tone); border-radius: 2px; z-index: -1; }
  .picks .empty b { color: var(--deep); }
  .picks .empty b::before { background: none; border: 1px solid var(--tone); }
  .picks span { flex: 1; }
  .picks li button { border: none; background: none; cursor: pointer; font-size: 18px; color: var(--ink-secondary); }
  .picks input { flex: 1; height: 100%; border: none; background: none; outline: none; font: 500 15px var(--font-text); user-select: text; }
  .tick { padding: 0; border: none; background: none; cursor: pointer; font: inherit; color: var(--deep); text-decoration: underline; }
  .intention { width: 470px; height: 34px; border: none; border-bottom: 1px dashed var(--line-default); background: none; outline: none; font: 400 20px var(--font-hand); color: var(--ink-primary); user-select: text; }
  .intention::placeholder { color: var(--ink-primary); }
  /* The two diamonds at the bottom right of the spread. */
  .done, .later { position: absolute; padding: 0; border: none; background: none; cursor: pointer; display: grid; place-items: center; color: var(--ink-on-fill); }
  .done { right: 22px; bottom: 26px; width: 150px; height: 150px; }
  .done::before { content: ''; position: absolute; inset: 22px; transform: rotate(45deg); background: var(--tone); border-radius: 12px; box-shadow: 0 10px 24px color-mix(in srgb, var(--ritual-purple) 40%, transparent); }
  .done span { position: relative; width: 90px; text-align: center; font: 700 16px/1.35 var(--font-text); }
  .later { right: 150px; bottom: 6px; width: 64px; height: 64px; }
  .later::before { content: ''; position: absolute; inset: 10px; transform: rotate(45deg); background: var(--ink-primary); border-radius: 6px; }
  .later span { position: relative; font: 700 12px var(--font-text); }
  .done:hover::before, .later:hover::before { filter: brightness(1.08); }
</style>
