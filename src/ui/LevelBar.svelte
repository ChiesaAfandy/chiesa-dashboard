<script lang="ts">
  // The level control, the same in every frame of every module (words decided 20 Nov:
  // "Open › · Expand ⤢ · Full page › · ‹ Smaller"):
  //   small sheet   ◆◇◇ Expand ⤢
  //   big sheet     ‹ Smaller ◆◆◇ Full page ›
  //   full page     ‹ Smaller ◆◆◆
  // The diamonds are filled up to where you are; each can be clicked to jump
  // there. The page stays the same (Week peek ⇄ Week panel ⇄ Week full page).
  import type { PageContext } from '../core/modules';
  import Icon from './Icon.svelte';

  /** `module`: whose level this is, when two are open (Journal left, Calendar right). */
  let { ctx, level, module }: { ctx: PageContext; level: 1 | 2 | 3; module?: string } = $props();
  const NAMES = ['Small', 'Expanded', 'Full page'];
  const down = $derived(level > 1 && ctx.level.can((level - 1) as 1 | 2, module) ? 'Smaller' : '');
  const up = $derived(level < 3 && ctx.level.can((level + 1) as 2 | 3, module) ? (level === 1 ? 'Expand' : 'Full page ›') : '');
</script>

<span class="levels" role="group" aria-label="Level {level} of 3">
  {#if down}<button class="btn small" onclick={() => ctx.level.go((level - 1) as 1 | 2, module)}>‹ {down}</button>{/if}
  <span class="dias">
    {#each [1, 2, 3] as n}
      <button class="dia" class:on={n <= level} disabled={n === level || !ctx.level.can(n as 1 | 2 | 3, module)} title={NAMES[n - 1]} aria-label={NAMES[n - 1]}
        onclick={() => ctx.level.go(n as 1 | 2 | 3, module)}></button>
    {/each}
  </span>
  {#if up}<button class="btn small quiet" onclick={() => ctx.level.go((level + 1) as 2 | 3, module)}>{up}{#if level === 1}<Icon name="arrows-out-simple" size={13} weight="bold" />{/if}</button>{/if}
</span>

<style>
  .levels { display: inline-flex; align-items: center; gap: 8px; }
  .dias { display: inline-flex; gap: 2px; }
  .dia { width: 15px; height: 20px; padding: 0; border: none; background: none; cursor: pointer; position: relative; }
  .dia::before { content: ''; position: absolute; left: 3px; top: 6px; width: 8px; height: 8px; transform: rotate(45deg); border: 1px solid var(--line-default); background: var(--bg-surface); border-radius: 1.5px; }
  .dia.on::before { background: var(--action); border-color: var(--action); }
  .dia:disabled { cursor: default; }
  .dia:not(:disabled):hover::before { border-color: var(--action); }
</style>
