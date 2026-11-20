<script lang="ts">
  import { toggleHidden } from '../../state/fade.svelte';
  // Every shortcut in one place (opens with ?, from the right-click menu, or
  // Settings → Shortcuts). The ones that open something can be clicked to try.
  import type { PageProps } from '../../core/modules';
  import ToolPanel from '../../ui/ToolPanel.svelte';
  import { openCaptureBox, openReportBox } from '../../platform/reports';

  let { ctx }: PageProps = $props();

  type Key = { keys: string; does: string; run?: () => void };
  const groups: { name: string; keys: Key[] }[] = [
    {
      name: 'From any app',
      keys: [
        { keys: 'Ctrl + Alt + .', does: 'Capture a line', run: () => void openCaptureBox() },
        { keys: 'Ctrl + Alt + /', does: 'Report a bug or idea', run: () => void openReportBox() },
        { keys: 'Ctrl + Alt + H', does: 'Hide or show the dashboard', run: () => void toggleHidden() },
      ],
    },
    {
      name: 'On the dashboard',
      keys: [
        { keys: 'Right-click', does: 'The quick menu' },
        { keys: 'Ctrl + K', does: 'Search', run: () => ctx.open('tools', 'search') },
        { keys: '?', does: 'This list' },
        { keys: 'Esc', does: 'Close the top thing' },
        { keys: '← →', does: 'Flip the tabs of what’s open' },
        { keys: 'Click empty space', does: 'Close what’s open' },
      ],
    },
    {
      name: 'Writing a line',
      keys: [
        { keys: 'Tab', does: 'Task · event · note · mood' },
        { keys: '15.00', does: 'An event at that time' },
        { keys: '#wo', does: 'Tags it' },
        { keys: 'fri · tmr · 21 nov', does: 'Sends it to that day' },
        { keys: '/f  /s  /r', does: 'To Future · Someday · Routines' },
      ],
    },
    {
      name: 'On a line',
      keys: [
        { keys: '↑ ↓', does: 'Move between lines' },
        { keys: 'Space', does: 'Done' },
        { keys: 'E or Enter', does: 'Edit' },
        { keys: 'T · M · #', does: 'Top 3 · move · tag' },
      ],
    },
    {
      name: 'Full page',
      keys: [
        { keys: '← → ↑ ↓', does: 'The other pages' },
        { keys: 'Ctrl + K', does: 'The capture bar' },
      ],
    },
  ];
</script>

<ToolPanel icon="keyboard" title="Shortcuts" note="? opens this" place="left: var(--zone-centre-left); top: var(--zone-top); width: var(--zone-centre-width)" onclose={() => ctx.close()}>
  <div class="sheet">
    {#each groups as group}
      <section>
        <p class="group label-s">{group.name}</p>
        {#each group.keys as key}
          {#if key.run}
            <button class="row" onclick={() => { ctx.close(); key.run?.(); }} title="Try it">
              <kbd>{key.keys}</kbd><span>{key.does}</span><span class="try label-s">try ›</span>
            </button>
          {:else}
            <div class="row"><kbd>{key.keys}</kbd><span>{key.does}</span></div>
          {/if}
        {/each}
      </section>
    {/each}
  </div>
</ToolPanel>

<style>
  .sheet { display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-5) var(--space-6); max-height: calc(var(--zone-panel-height) - 120px); overflow-y: auto; }
  section { display: grid; align-content: start; gap: 2px; }
  .group { margin: 0 0 var(--space-1); color: var(--ink-secondary); }
  .row { display: grid; grid-template-columns: 112px 1fr auto; align-items: baseline; gap: var(--space-3); padding: 5px 6px; border: none; border-radius: var(--radius-button); background: none; text-align: left; font: 400 13px/1.3 var(--font-text); color: var(--ink-primary); }
  button.row { cursor: pointer; }
  button.row:hover { background: var(--bg-canvas); }
  kbd { justify-self: start; padding: 1px 7px; border: 1px solid var(--line-default); border-bottom-width: 2px; border-radius: 6px; background: var(--bg-surface); font: 600 12px var(--font-text); color: var(--accent-sky-deep); white-space: nowrap; }
  .try { color: var(--accent-sky); }
</style>
