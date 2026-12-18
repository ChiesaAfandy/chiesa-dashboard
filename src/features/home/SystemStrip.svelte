<script lang="ts">
  // The system strip (Chiesa 2 Dec 2026, after 1.5.0's hover row felt confusing): the keys about
  // the dashboard itself, bottom right, on every screen (Home and full pages).
  //   Full      all of them, always: Monitor · Overlay · Compact · Hide · Settings (the look
  //             from before 1.5.0). Hide next to Settings: it's used most; Monitor only with two monitors.
  //   Compact   one More key. A click slides the row out to its left: Monitor · Overlay · Full ·
  //             Hide · Settings (Full where Compact is in Full). It folds on a second click, on
  //             a key's job, on Esc and on a press anywhere else (App.svelte, boot.svelte.ts).
  //   Compact   Full → Compact in one press, closing whatever is open (state/view.svelte.ts).
  //   Hide      a toggle (foundation B5.8); Hidden leaves the Show key, bottom left.
  // Also in the right-click menu, the tray and their keys. A WAI-ARIA toolbar: ← → move.
  import { pageCtx } from '../shell/context.svelte';
  import { toggleHidden } from '../../state/fade.svelte';
  import { toggleMonitor } from '../../state/placement.svelte';
  import { setOverlayMode, ui } from '../../state/ui.svelte';
  import { toggleCompact } from '../../state/view.svelte';
  import Diamond from '../../ui/Diamond.svelte';
  import Icon from '../../ui/Icon.svelte';

  const compact = $derived(ui.view === 'compact' && !ui.book);
  const size = $derived(compact ? 46 : 60);

  const keys = $derived([
    ...(ui.monitors > 1
      ? [{ id: 'monitor', label: ui.onMain ? 'Back' : 'Monitor', title: ui.onMain ? 'Back to the side monitor · Ctrl+Alt+M' : 'Move to the main monitor · Ctrl+Alt+M', icon: 'monitor-arrow-up', run: () => void toggleMonitor(), pressed: ui.onMain }]
      : []),
    { id: 'overlay', label: 'Overlay', title: ui.overlay ? 'Overlay mode is on: turn it off' : 'Turn overlay mode on', icon: 'stack', run: () => setOverlayMode(!ui.overlay), pressed: ui.overlay },
    ui.view === 'compact' // on a full page from Compact (main monitor) the row is the full one, the key still says Full
      ? { id: 'view', label: 'Full', title: 'Full: everything back · Ctrl+Alt+C', icon: 'arrows-out-simple', run: () => toggleCompact(), pressed: false }
      : { id: 'view', label: 'Compact', title: 'Compact: just the clock · Ctrl+Alt+C', icon: 'arrows-in-simple', run: () => toggleCompact(), pressed: false },
    { id: 'hide', label: 'Hide', title: 'Hide the dashboard · Ctrl+Alt+H', icon: 'eye', run: () => void toggleHidden(), pressed: false },
    { id: 'settings', label: 'Settings', title: 'Settings', icon: 'gear-six', run: () => pageCtx.open('tools', 'settings'), pressed: false },
  ]);
  const shown = $derived(!compact || ui.systemRow);

  function press(run: () => void) {
    ui.systemRow = false;
    run();
  }

  let focused = $state(-1); // -1: the last key (Settings in Full, More in Compact)
  function onkeydown(event: KeyboardEvent) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const buttons = [...(event.currentTarget as HTMLElement).querySelectorAll<HTMLButtonElement>('button')];
    const at = buttons.indexOf(document.activeElement as HTMLButtonElement);
    const next = (at + (event.key === 'ArrowRight' ? 1 : buttons.length - 1)) % buttons.length;
    focused = next === buttons.length - 1 ? -1 : next;
    buttons[next]?.focus();
  }
  function slide(_: Element) {
    return { duration: 150, css: (t: number) => `opacity: ${t}; transform: translateX(${(1 - t) * 12}px)` };
  }
</script>

<!-- svelte-ignore a11y_interactive_supports_focus -->
<!-- data-neutral: these keys don't close what you have open (Hide then Show brings it all back);
     Compact closes it all by itself. -->
<div class="strip" class:compact data-neutral role="toolbar" aria-label="Dashboard" tabindex={-1} {onkeydown}>
  {#if shown}
    <div class="row" transition:slide>
      {#each keys as key, i (key.id)}
        <Diamond {size} keycap below tone={key.pressed ? 'soft' : 'glass'} label={key.label} title={key.title}
          pressed={key.pressed} tabindex={!compact && (i === focused || (focused === -1 && i === keys.length - 1)) ? 0 : -1} onclick={() => press(key.run)}>
          <Icon name={key.icon} size={compact ? 16 : 18} weight="bold" />
        </Diamond>
      {/each}
    </div>
  {/if}
  {#if compact}
    <Diamond size={52} keycap below tone={ui.systemRow ? 'soft' : 'glass'} label={ui.systemRow ? 'Close' : 'More'}
      title={ui.systemRow ? 'Close' : 'Overlay, Hide, Full, Settings'} expanded={ui.systemRow} tabindex={0}
      onclick={() => (ui.systemRow = !ui.systemRow)}>
      <Icon name={ui.systemRow ? 'close' : 'dots-three'} size={18} weight="bold" />
    </Diamond>
  {/if}
</div>

<style>
  .strip { position: absolute; right: var(--zone-strip-right); bottom: var(--zone-strip-bottom); padding-bottom: 26px; display: flex; align-items: flex-end; gap: 10px; }
  .row { display: flex; align-items: flex-end; gap: 10px; }
</style>
