<script lang="ts">
  // Hidden in overlay mode (2 Dec 2026, Figma page 4 round 3): the one thing left on screen,
  // fully visible, bottom right where the keys are (Chiesa 2 Dec 22.50), so showing the dashboard again is one quick click. Red when
  // something is late. Also the tray and Ctrl+Alt+H.
  import { toggleHidden } from '../../state/fade.svelte';
  import { ui } from '../../state/ui.svelte';
  import Diamond from '../../ui/Diamond.svelte';
  import Icon from '../../ui/Icon.svelte';
</script>

<div class="show-key" data-show-key data-neutral>
  <Diamond size={52} keycap below tone={ui.alert ? 'red' : 'glass'} label="Show" title="Show the dashboard · Ctrl+Alt+H" onclick={() => void toggleHidden()}>
    <Icon name="eye-slash" size={16} weight="bold" />
  </Diamond>
</div>

<style>
  .show-key { position: absolute; right: var(--zone-strip-right); bottom: var(--zone-strip-bottom); padding-bottom: 26px; }
</style>
