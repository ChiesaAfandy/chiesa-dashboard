<script lang="ts">
  // The system strip (decided 20 Nov, Figma "R3 · Home", option B): the three things about
  // the dashboard itself, on the bottom-right screen edge. It stays on every screen
  // (Home and full pages), in the same place (compass §11; audit I2).
  //   Hide      a toggle (compass §11 rule 8). Overlay mode: only this key stays, as
  //             "Show" (an eye with a slash; red if something is late). Window mode:
  //             the window minimises. Also from the tray and Ctrl+Alt+H.
  //   Monitor   to the main monitor and back (Chiesa 26 Nov; Ctrl+Alt+M, the tray). Only with two monitors.
  //   Overlay   overlay mode on/off.
  //   Settings  opens Settings.
  // A WAI-ARIA toolbar: one Tab stop, ← → move between the keys.
  import { pageCtx } from '../../boot.svelte';
  import { toggleHidden } from '../../state/fade.svelte';
  import { toggleMonitor } from '../../state/placement.svelte';
  import { setOverlayMode, ui } from '../../state/ui.svelte';
  import Diamond from '../../ui/Diamond.svelte';
  import Icon from '../../ui/Icon.svelte';

  let focused = $state(0);
  const items = $derived([
    { id: 'hide', label: ui.hidden ? 'Show' : 'Hide', title: ui.hidden ? 'Show the dashboard · Ctrl+Alt+H' : 'Hide the dashboard · Ctrl+Alt+H', icon: ui.hidden ? 'eye-slash' : 'eye', run: () => void toggleHidden(), pressed: ui.hidden },
    ...(ui.monitors > 1
      ? [{ id: 'monitor', label: ui.onMain ? 'Back' : 'Monitor', title: ui.onMain ? 'Back to the side monitor · Ctrl+Alt+M' : 'Move to the main monitor · Ctrl+Alt+M', icon: 'monitor-arrow-up', run: () => void toggleMonitor(), pressed: ui.onMain }]
      : []),
    { id: 'overlay', label: 'Overlay', title: ui.overlay ? 'Overlay mode is on: turn it off' : 'Turn overlay mode on', icon: 'stack', run: () => setOverlayMode(!ui.overlay), pressed: ui.overlay },
    { id: 'settings', label: 'Settings', title: 'Settings', icon: 'gear-six', run: () => pageCtx.open('tools', 'settings') },
  ]);
  function onkeydown(event: KeyboardEvent) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    focused = (focused + (event.key === 'ArrowRight' ? 1 : items.length - 1)) % items.length;
    (event.currentTarget as HTMLElement).querySelectorAll('button')[focused]?.focus();
  }
</script>

<!-- svelte-ignore a11y_interactive_supports_focus -->
<!-- data-neutral: Hide, Overlay and Settings don't close what you have open (Hide then Show brings it all back). -->
<div class="strip" data-neutral role="toolbar" aria-label="Dashboard" tabindex={-1} {onkeydown}>
  {#each items as item, i (item.id)}
    <span class="key" data-show-key={item.id === 'hide' ? '' : undefined}>
      <Diamond size={60} keycap below tone={item.id === 'hide' && ui.hidden && ui.alert ? 'red' : item.pressed ? 'soft' : 'glass'} label={item.label} title={item.title}
        pressed={item.pressed} tabindex={i === focused ? 0 : -1} onclick={item.run}>
        <Icon name={item.icon} size={18} weight="bold" />
      </Diamond>
    </span>
  {/each}
</div>

<style>
  .strip { position: absolute; right: var(--zone-strip-right); bottom: var(--zone-strip-bottom); padding-bottom: 26px; display: flex; gap: 10px; }
</style>