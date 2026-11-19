<script lang="ts">
  // How did the day feel? Five diamonds, filled only when picked.
  import { MOODS, type Mood } from '../../../core/model';

  let { value, onpick }: { value?: Mood; onpick: (mood: Mood) => void } = $props();
</script>

<div class="moods" role="radiogroup" aria-label="Mood">
  {#each MOODS as mood}
    <button class="mood" class:picked={value === mood} style:--c="var(--mood-{mood})" role="radio"
      aria-checked={value === mood} onclick={() => onpick(mood)}>
      <span class="shape"></span>
      <span class="label-s">{mood}</span>
    </button>
  {/each}
</div>

<style>
  .moods { display: flex; justify-content: space-between; gap: 8px; }
  .mood { flex: 1; display: grid; justify-items: center; gap: 8px; padding: 10px 0 6px; border: none; background: none; cursor: pointer; border-radius: var(--radius-row); text-transform: capitalize; color: var(--ink-secondary); }
  .mood:hover { background: var(--bg-surface); }
  .shape { width: 26px; height: 26px; transform: rotate(45deg); border: 2px solid var(--c); border-radius: 4px; transition: background var(--motion-fast); }
  .picked .shape { background: var(--c); }
  .picked { color: var(--ink-primary); font-weight: 700; }
</style>
