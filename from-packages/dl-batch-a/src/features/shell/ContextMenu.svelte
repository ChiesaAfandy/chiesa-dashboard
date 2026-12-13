<script lang="ts">
  // Right-click anywhere in the dashboard → "Report this…" (a screenshot with a
  // ring where you clicked, and the name of what you clicked, then the Report box;
  // src-tauri/src/report.rs). Text fields keep the normal copy/paste menu.
  import { invoke, isTauri } from '@tauri-apps/api/core';
  import Icon from '../../ui/Icon.svelte';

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
    if (element.closest('input, textarea, [contenteditable="true"]')) return; // keep copy / paste
    event.preventDefault();
    menu = {
      x: Math.min(event.clientX, window.innerWidth - 190),
      y: Math.min(event.clientY, window.innerHeight - 50),
      at: [event.clientX, event.clientY], // the ring goes where you clicked
      target: describe(element),
    };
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
  <div class="catch" data-hit onclick={close} oncontextmenu={(e) => (e.preventDefault(), close())}></div>
  <div class="menu" role="menu" data-hit style="left: {menu.x}px; top: {menu.y}px">
    <button role="menuitem" onclick={() => void reportThis()}>
      <Icon name="pencil" size={16} /> Report this…
    </button>
  </div>
{/if}

<style>
  .catch { position: fixed; inset: 0; z-index: 9998; }
  .menu {
    position: fixed; z-index: 9999; padding: var(--space-1);
    background: var(--bg-surface); border: 1px solid var(--line-soft); border-radius: var(--radius-row);
    box-shadow: var(--shadow-panel, 0 6px 20px rgba(40, 60, 90, 0.18));
  }
  button {
    display: flex; align-items: center; gap: var(--space-2); width: 100%; padding: 6px var(--space-3);
    border: none; border-radius: var(--radius-button); background: none; cursor: pointer;
    font: 400 14px var(--font-text); color: var(--ink-primary); white-space: nowrap;
  }
  button:hover, button:focus-visible { background: var(--bg-canvas); color: var(--accent-sky); outline: none; }
</style>
