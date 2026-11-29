<script lang="ts">
  // A reminder's times of day: one chip per time (× takes it out) and a field to add one ("13.00").
  let { times, onchange }: { times: string[]; onchange: (times: string[]) => void } = $props();
  let draft = $state('');
  function add() {
    const m = /^(\d{1,2})[.:]?(\d{2})?$/.exec(draft.trim());
    if (!m) return;
    const t = `${m[1].padStart(2, '0')}.${m[2] ?? '00'}`;
    if (Number(m[1]) < 24 && !times.includes(t)) onchange([...times, t].sort());
    draft = '';
  }
</script>

<span class="times" role="group" aria-label="Times of day">
  {#each times as t (t)}
    <span class="time">{t}<button aria-label="Take {t} out" onclick={() => onchange(times.filter((x) => x !== t))}>×</button></span>
  {/each}
  <input bind:value={draft} placeholder="add a time · 13.00" aria-label="Add a time" onkeydown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add(); } }} />
  <button class="add" disabled={!draft.trim()} onclick={add}>Add time</button>
</span>

<style>
  .times { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 4px; }
  .time { display: inline-flex; align-items: center; gap: 2px; height: 26px; padding: 0 4px 0 10px; border: 1px solid var(--accent-sky); border-radius: 13px; background: var(--accent-sky-soft); font: 700 12px var(--font-text); color: var(--accent-sky-deep); }
  .time button { width: 20px; height: 20px; border: 0; border-radius: 50%; background: none; cursor: pointer; color: inherit; font: 700 13px var(--font-text); }
  input { width: 128px; height: 32px; padding: 0 10px; border: 1px solid var(--line-default); border-radius: 16px; background: var(--bg-surface); color: var(--ink-primary); font: 500 12px var(--font-text); }
  .add { height: 32px; padding: 0 10px; border: 1px solid var(--line-default); border-radius: 16px; background: var(--bg-surface); cursor: pointer; font: 700 12px var(--font-text); color: var(--accent-sky-deep); }
  .add:disabled { color: var(--ink-placeholder); cursor: default; }
</style>
