<script lang="ts">
  // The system strip (decided 20 Nov, Figma page 4 "R3 · Home", option B): the three
  // things about the dashboard itself, on the bottom-right screen edge (the edge stops
  // the mouse, so they are easy to hit).
  //   Hide      overlay mode: step back now (ambient mode) until you rest the mouse on
  //             the clock; window mode: minimise the window.
  //   Overlay   overlay mode on/off.
  //   Settings  opens Settings.
  // A WAI-ARIA toolbar: one Tab stop, ← → move between the three.
  import { getCurrentWindow } from '@tauri-apps/api/window';
  import { isTauri } from '@tauri-apps/api/core';
  import { pageCtx } from '../../boot.svelte';
  import { hideNow } from '../../state/fade.svelte';
  import { setOverlayMode, ui } from '../../state/ui.svelte';
  import Diamond from '../../ui/Diamond.svelte';
  import Icon from '../../ui/Icon.svelte';

  let focused = $state(0);
  function hide() {
    if (ui.overlay) hideNow();
    else if (isTauri()) void getCurrentWindow().minimize();
  }
  const items = $derived([
    { label: 'Hide', title: ui.overlay ? 'Step back until you rest the mouse on the clock' : 'Minimise the dashboard', icon: 'eye', run: hide },
    { label: 'Overlay', title: ui.overlay ? 'Overlay mode is on: turn it off' : 'Turn overlay mode on', icon: 'layers', run: () => setOverlayMode(!ui.overlay), on: ui.overlay },
    { label: 'Settings', title: 'Settings', icon: 'gear', run: () => pageCtx.open('tools', 'settings') },
  ]);
  function onkeydown(event: KeyboardEvent) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    focused = (focused + (event.key === 'ArrowRight' ? 1 : 2)) % 3;
    (event.currentTarget as HTMLElement).querySelectorAll('button')[focused]?.focus();
  }
</script>

<!-- svelte-ignore a11y_interactive_supports_focus -->
<div class="strip" data-hit role="toolbar" aria-label="Dashboard" tabindex={-1} {onkeydown}>
  {#each items as item, i}
    <Diamond size={60} keycap below tone={item.on ? 'soft' : 'glass'} label={item.label} title={item.title} tabindex={i === focused ? 0 : -1} onclick={item.run}>
      <Icon name={item.icon} size={17} weight={2} />
    </Diamond>
  {/each}
</div>

<style>
  .strip { position: absolute; right: var(--zone-strip-right); bottom: var(--zone-strip-bottom); padding-bottom: 26px; display: flex; gap: 10px; }
</style>
