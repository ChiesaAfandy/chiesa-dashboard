<script lang="ts">
  // The compass in the Book's right column (Figma): the clock in the middle,
  // the other journal pages as diamonds around it. Arrow keys work too
  // (when you are not typing). Slots: ← Day · → Future · ↑ Someday · ↓ Routines;
  // Month takes the slot of the page you are on.
  import Clock from '../home/Clock.svelte';
  import Diamond from '../../ui/Diamond.svelte';
  import Icon from '../../ui/Icon.svelte';

  let { current, onpick, plain = false }: { current: string; onpick: (page: string) => void; plain?: boolean } = $props();

  const NAMES: Record<string, string> = { day: 'Day', month: 'Month', future: 'Future', someday: 'Someday', routines: 'Routines' };
  const ICONS: Record<string, string> = { day: 'sun', month: 'calendar', future: 'calendar', someday: 'cloud', routines: 'repeat' };
  const slots = $derived.by(() => {
    const base: Record<'left' | 'right' | 'up' | 'down', string> = { left: 'day', right: 'future', up: 'someday', down: 'routines' };
    for (const key of Object.keys(base) as Array<keyof typeof base>) if (base[key] === current) base[key] = 'month';
    return base;
  });

  function onkeydown(event: KeyboardEvent) {
    if (plain || event.altKey || event.ctrlKey || event.metaKey) return;
    const target = event.target as HTMLElement;
    if (target.closest('input, textarea, [contenteditable], [data-row]')) return;
    const key = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' }[event.key] as keyof typeof slots | undefined;
    if (!key) return;
    event.preventDefault();
    onpick(slots[key]);
  }
</script>

<svelte:window {onkeydown} />

<div class="compass" class:plain>
  <div class="clock"><Clock /></div>
  {#if !plain}
    {#each Object.entries(slots) as [slot, page] (slot)}
      <div class="sat {slot}">
        <Diamond size={108} label={NAMES[page]} title="{NAMES[page]} ({ { left: '←', right: '→', up: '↑', down: '↓' }[slot] })" onclick={() => onpick(page)}>
          <Icon name={ICONS[page]} size={18} />
        </Diamond>
      </div>
    {/each}
    <p class="hint">← {NAMES[slots.left]}  ·  → {NAMES[slots.right]}  ·  ↑ {NAMES[slots.up]}  ·  ↓ {NAMES[slots.down]}   (arrow keys too)</p>
  {/if}
</div>

<style>
  .compass { position: absolute; left: 0; top: 96px; width: 560px; height: 560px; border-left: 1px solid var(--line-soft); border-top: 1px solid var(--line-soft); }
  .compass.plain { border: none; }
  .clock { position: absolute; left: 160px; top: 135px; }
  .sat { position: absolute; }
  .sat.left { left: 41px; top: 201px; }
  .sat.right { left: 411px; top: 201px; }
  .sat.up { left: 226px; top: 21px; }
  .sat.down { left: 226px; top: 381px; }
  .hint { position: absolute; left: 0; right: 0; top: 520px; margin: 0; text-align: center; white-space: pre; font: 500 12px var(--font-text); color: var(--ink-secondary); }
</style>
