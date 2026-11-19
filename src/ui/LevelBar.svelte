<script lang="ts">
  // The level control (Figma 128), the same in every frame of every module:
  //   peek        ◆◇◇ Open panel ›
  //   panel       ‹ Peek ◆◆◇ Full page ›
  //   full page   ‹ Panel ◆◆◆
  // The diamonds are filled up to where you are; each can be clicked to jump
  // there. The page stays the same (Week peek ⇄ Week panel ⇄ Week full page).
  import type { PageContext } from '../core/modules';

  /** `module`: whose level this is, when two are open (Journal left, Calendar right). */
  let { ctx, level, module }: { ctx: PageContext; level: 1 | 2 | 3; module?: string } = $props();
  const NAMES = ['Peek', 'Panel', 'Full page'];
  const down = $derived(level > 1 && ctx.level.can((level - 1) as 1 | 2, module) ? NAMES[level - 2] : '');
  const up = $derived(level < 3 && ctx.level.can((level + 1) as 2 | 3, module) ? (level === 1 ? 'Open panel' : 'Full page') : '');
</script>

<span class="levels" role="group" aria-label="Level {level} of 3">
  {#if down}<button class="pill" onclick={() => ctx.level.go((level - 1) as 1 | 2, module)}>‹ {down}</button>{/if}
  <span class="dias">
    {#each [1, 2, 3] as n}
      <button class="dia" class:on={n <= level} disabled={n === level || !ctx.level.can(n as 1 | 2 | 3, module)} title={NAMES[n - 1]} aria-label={NAMES[n - 1]}
        onclick={() => ctx.level.go(n as 1 | 2 | 3, module)}></button>
    {/each}
  </span>
  {#if up}<button class="pill up" onclick={() => ctx.level.go((level + 1) as 2 | 3, module)}>{up} ›</button>{/if}
</span>

<style>
  .levels { display: inline-flex; align-items: center; gap: 8px; }
  .dias { display: inline-flex; gap: 2px; }
  .dia { width: 15px; height: 20px; padding: 0; border: none; background: none; cursor: pointer; position: relative; }
  .dia::before { content: ''; position: absolute; left: 3px; top: 6px; width: 8px; height: 8px; transform: rotate(45deg); border: 1px solid var(--line-default); background: var(--bg-surface); border-radius: 1.5px; }
  .dia.on::before { background: var(--accent-sky); border-color: var(--accent-sky); }
  .dia:disabled { cursor: default; }
  .dia:not(:disabled):hover::before { border-color: var(--accent-sky); }
  .pill { display: inline-flex; align-items: center; height: 28px; padding: 0 12px; border: 1px solid var(--line-default); border-radius: 14px; background: var(--bg-surface); cursor: pointer; font: 700 12px var(--font-text); color: var(--ink-primary); white-space: nowrap; }
  .pill.up { border-color: rgb(51 185 238 / 0.6); background: var(--accent-sky-soft); color: var(--accent-sky-deep); }
  .pill:hover { border-color: var(--accent-sky); }
</style>
