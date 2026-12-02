<script lang="ts">
  // The system strip (2 Dec 2026, Figma page 4 "Hide · Quiet · Overlay", round 3): the
  // Settings key, bottom right, on every screen (Home and full pages).
  //   At rest      only Settings. Click it: Settings.
  //   Rest on it   Monitor · Overlay · Quiet · Hide appear in a row to its left, a little smaller,
  //                with a gap before Settings (they come from it). Most used next to it.
  //                Opens after 150 ms (a pass-by doesn't), stays while the mouse is anywhere
  //                over the row (gaps too), closes 500 ms after it leaves. Keyboard focus
  //                opens it as well; ← → move between the keys (a WAI-ARIA toolbar).
  //   Hide       a toggle (compass §11 rule 8); Hidden leaves the Show key, bottom left.
  //   Monitor    to the main monitor and back (Ctrl+Alt+M). Only with two monitors.
  //   Overlay    overlay mode on/off.
  //   Quiet      just the small clock, Focus, the pill and Home (Full only; Home comes back).
  // Not hover-only: all three are in the right-click menu, the tray and their keys too.
  import { onMount } from 'svelte';
  import { isTauri } from '@tauri-apps/api/core';
  import { listen } from '@tauri-apps/api/event';
  import { pageCtx } from '../../boot.svelte';
  import { toggleHidden } from '../../state/fade.svelte';
  import { toggleMonitor } from '../../state/placement.svelte';
  import { setOverlayMode, ui } from '../../state/ui.svelte';
  import { toggleQuiet } from '../../state/view.svelte';
  import Diamond from '../../ui/Diamond.svelte';
  import Icon from '../../ui/Icon.svelte';

  const quiet = $derived(ui.view === 'quiet' && !ui.book);
  const big = $derived(quiet ? 52 : 60);
  const small = $derived(quiet ? 46 : 52);

  const group = $derived([
    ...(ui.monitors > 1
      ? [{ id: 'monitor', label: ui.onMain ? 'Back' : 'Monitor', title: ui.onMain ? 'Back to the side monitor · Ctrl+Alt+M' : 'Move to the main monitor · Ctrl+Alt+M', icon: 'monitor-arrow-up', run: () => void toggleMonitor(), pressed: ui.onMain }]
      : []),
    { id: 'overlay', label: 'Overlay', title: ui.overlay ? 'Overlay mode is on: turn it off' : 'Turn overlay mode on', icon: 'stack', run: () => setOverlayMode(!ui.overlay), pressed: ui.overlay },
    // Into Quiet (Home is the way back). Shown in Full only.
    ...(ui.view === 'full' && !ui.book ? [{ id: 'quiet', label: 'Quiet', title: 'Quiet: just the clock (Home brings everything back)', icon: 'arrows-in-simple', run: () => toggleQuiet(), pressed: false }] : []),
    { id: 'hide', label: 'Hide', title: 'Hide the dashboard · Ctrl+Alt+H', icon: 'eye', run: () => void toggleHidden(), pressed: false },
  ]);

  let open = $state(false);
  let opening: ReturnType<typeof setTimeout> | undefined;
  let closing: ReturnType<typeof setTimeout> | undefined;
  function enter() {
    clearTimeout(closing);
    if (!open) {
      clearTimeout(opening);
      opening = setTimeout(() => (open = true), 150);
    }
  }
  function leave() {
    clearTimeout(opening);
    clearTimeout(closing);
    closing = setTimeout(() => (open = false), 500);
  }
  function focusin() {
    clearTimeout(closing);
    open = true;
  }
  function focusout(event: FocusEvent) {
    if (!(event.currentTarget as HTMLElement).contains(event.relatedTarget as Node | null)) leave();
  }
  // Overlay mode: once the mouse leaves everything clickable the window stops seeing it,
  // so Rust says so (src-tauri/src/overlay.rs "cursor-over-ui").
  onMount(() => {
    if (!isTauri()) return;
    const stop = listen<boolean>('cursor-over-ui', ({ payload }) => { if (!payload && open) leave(); });
    return () => void stop.then((f) => f());
  });

  function onkeydown(event: KeyboardEvent) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const keys = [...(event.currentTarget as HTMLElement).querySelectorAll<HTMLButtonElement>('button')];
    const at = keys.indexOf(document.activeElement as HTMLButtonElement);
    const next = (at + (event.key === 'ArrowRight' ? 1 : keys.length - 1)) % keys.length;
    keys[next]?.focus();
  }
  function slide(_: Element) {
    return { duration: 150, css: (t: number) => `opacity: ${t}; transform: translateX(${(1 - t) * 12}px)` };
  }
</script>

<!-- svelte-ignore a11y_interactive_supports_focus -->
<!-- data-neutral: these keys don't close what you have open (Hide then Show brings it all back).
     data-hit while open: the whole row, gaps included, keeps the mouse in overlay mode. -->
<div class="strip" class:open class:quiet data-neutral data-hit={open ? '' : undefined} role="toolbar" aria-label="Dashboard" tabindex={-1}
  {onkeydown} onpointerenter={enter} onpointerleave={leave} onfocusin={focusin} onfocusout={focusout}>
  {#if open}
    <div class="group" transition:slide>
      {#each group as item (item.id)}
        <span class="key" style:--w="{small + 14}px">
          <Diamond size={small} keycap below tone={item.pressed ? 'soft' : 'glass'} label={item.label} title={item.title}
            pressed={item.pressed} tabindex={-1} onclick={item.run}>
            <Icon name={item.icon} size={16} weight="bold" />
          </Diamond>
        </span>
      {/each}
    </div>
  {/if}
  <span class="key" style:--w="{big + 14}px">
    <Diamond size={big} keycap below tone={open ? 'soft' : 'glass'} label="Settings" title="Settings" tabindex={0}
      onclick={() => pageCtx.open('tools', 'settings')}>
      <Icon name="gear-six" size={18} weight="bold" />
    </Diamond>
  </span>
</div>

<style>
  .strip { position: absolute; right: var(--zone-strip-right); bottom: var(--zone-strip-bottom); padding-bottom: 26px; display: flex; align-items: flex-end; gap: 22px; }
  .group { display: flex; align-items: flex-end; }
  .key { width: var(--w); display: flex; justify-content: center; }
  @media (prefers-reduced-motion: reduce) { .group { transition: none; } }
</style>
