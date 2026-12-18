<script lang="ts">
  import { viaDoor } from '../../state/events.svelte';
  import { stageZoom } from '../../ui/stage';
  // Right-click anywhere in the dashboard: the quick menu. "Report this…" (a
  // screenshot with a ring where you clicked, and the name of what you clicked,
  // then the Report box; src-tauri/src/report.rs), then everything that has a
  // shortcut, with the shortcut shown so it's learnt by using it.
  // Text fields keep the normal copy/paste menu. ↑ ↓ Enter work too.
  import { invoke, isTauri } from '@tauri-apps/api/core';
  import { tick } from 'svelte';
  import { commands, itemEntries, menuItems, withLines, type ItemEntry } from './commands.svelte';
  import Icon from '../../ui/Icon.svelte';
  import { takePointed } from '../../ui/contextItems';

  // Everything after "Report this…" comes from the one action list (core/commandList.ts, R5, G3).
  type Item = { icon: string; label: string; keys?: string; on?: boolean; run: () => void } | 'line';
  // What was clicked can say what it is (pointAt, ui/contextItems.ts); its kind's actions come first (a journal line: Done, Make it a priority, …).
  let own = $state<Array<ItemEntry | 'line'>>([]);
  // Report this… stays first, always in the same place (26 Nov: with the line's items above it,
  // a quick right-click → first item archived a line instead of reporting it).
  const items = $derived.by((): Item[] => [
    { icon: 'pencil', label: 'Report this…', keys: 'Ctrl+Alt+/', run: () => void reportThis() },
    'line',
    ...own.map((c): Item => (c === 'line' ? 'line' : { icon: c.icon, label: c.label, keys: c.keys, run: c.run })),
    ...(own.length ? ['line' as const] : []),
    ...menuItems(commands()).map((c): Item => (c === 'line' ? 'line' : { icon: c.icon, label: c.name, keys: c.keys, on: c.on, run: () => c.run() })),
  ]);
  let list = $state<HTMLElement>();

  let menu = $state<null | { x: number; y: number; at: [number, number]; target: string }>(null);

  /** Names what was clicked, so a report can be found without asking:
   *  the labelled parents, their class names, and the clicked text. */
  function describe(element: Element): string {
    const names: string[] = [];
    const places: string[] = [];
    if (element.matches('main, body, html')) return 'empty space';
    for (let node: Element | null = element; node && node !== document.body; node = node.parentElement) {
      const label = node.getAttribute('aria-label') ?? (/^(BUTTON|H1|H2|H3)$/.test(node.tagName) ? node.textContent?.trim().slice(0, 40) : null);
      if (label && !names.includes(label) && names.length < 3) names.push(label);
      const place = [...node.classList].find((c) => !c.startsWith('svelte-'));
      if (place && !places.includes(place) && places.length < 4) places.push(place);
    }
    // Its own text only when it is a small thing (a button, a row), not a whole card or the background.
    const text = element.children.length <= 3 ? element.textContent?.trim().replace(/\s+/g, ' ').slice(0, 60) : '';
    return [names.reverse().join(' › '), places.length ? `(${places.reverse().join(' › ')})` : '', text ? `"${text}"` : '']
      .filter(Boolean)
      .join(' ');
  }

  function oncontextmenu(event: MouseEvent) {
    const element = event.target as Element;
    const pointed = takePointed(); // taken once: the next right-click starts empty
    if (element.closest('input, textarea, [contenteditable="true"]')) return; // keep copy / paste
    event.preventDefault();
    const offered = withLines(itemEntries(pointed));
    own = offered;
    const z = stageZoom(); // screen pixels → stage pixels
    menu = {
      x: Math.min(event.clientX / z, window.innerWidth / z - 250),
      y: Math.min(event.clientY / z, window.innerHeight / z - 330 - offered.length * 34),
      at: [event.clientX, event.clientY], // the ring goes where you clicked (screen pixels, for Rust)
      target: describe(element),
    };
    void tick().then(() => list?.querySelector('button')?.focus());
  }

  function pick(item: Exclude<Item, 'line'>) {
    if (item.label !== 'Report this…') menu = null;
    viaDoor('right-click', () => item.run()); // the event log's `how` (G7)
  }

  // ↑ ↓ move between items (Enter clicks the focused one).
  function onmenukey(event: KeyboardEvent) {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    const buttons = [...(list?.querySelectorAll('button') ?? [])];
    const at = buttons.indexOf(document.activeElement as HTMLButtonElement);
    buttons[(at + (event.key === 'ArrowDown' ? 1 : buttons.length - 1)) % buttons.length]?.focus();
  }

  async function reportThis() {
    if (!menu) return;
    const { at: [x, y], target } = menu;
    menu = null; // gone before the screenshot
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
    if (isTauri()) void invoke('report_here', { x, y, target });
  }

  const close = () => (menu = null);
</script>

<svelte:window {oncontextmenu} onblur={close} onkeydowncapture={(e) => e.key === 'Escape' && menu && (e.stopImmediatePropagation(), close())} />

{#if menu}
  <!-- svelte-ignore a11y_no_static_element_interactions, a11y_click_events_have_key_events -->
  <div class="catch" data-hit data-neutral onclick={close} oncontextmenu={(e) => (e.preventDefault(), close())}></div>
  <!-- svelte-ignore a11y_interactive_supports_focus -->
  <div class="menu" role="menu" data-hit data-neutral style="left: {menu.x}px; top: {menu.y}px" bind:this={list} onkeydown={onmenukey}>
    {#each items as item}
      {#if item === 'line'}<hr />{:else}
        <button role="menuitem" onclick={() => pick(item)}>
          <Icon name={item.icon} size={16} /><span class="label">{item.label}</span>
          {#if item.on !== undefined}<span class="state" class:on={item.on}>{item.on ? 'on' : 'off'}</span>{/if}
          {#if item.keys}<kbd>{item.keys}</kbd>{/if}
        </button>
      {/if}
    {/each}
  </div>
{/if}

<style>
  .catch { position: fixed; inset: 0; z-index: 9998; }
  .menu {
    position: fixed; z-index: 9999; padding: var(--space-1);
    background: var(--bg-surface); border: 1px solid var(--line-soft); border-radius: var(--radius-row);
    box-shadow: var(--shadow-panel);
  }
  button {
    display: flex; align-items: center; gap: var(--space-2); width: 100%; padding: 6px var(--space-3);
    border: none; border-radius: var(--radius-button); background: none; cursor: pointer;
    font: 400 14px var(--font-text); color: var(--ink-primary); white-space: nowrap;
  }
  button:hover, button:focus-visible, button:focus { background: var(--bg-canvas); color: var(--accent-sky); outline: none; }
  button:active { background: var(--accent-sky-soft); }
  .menu { min-width: 230px; }
  .label { flex: 1; text-align: left; }
  kbd, .state { font: 600 12px var(--font-text); color: var(--ink-placeholder); }
  .state.on { color: var(--accent-sky); }
  hr { margin: 3px 6px; border: none; border-top: 1px solid var(--line-soft); }
</style>
