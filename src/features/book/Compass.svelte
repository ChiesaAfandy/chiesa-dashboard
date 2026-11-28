<script lang="ts">
  // The compass in the Book's right column (Figma): the clock in the middle,
  // the module's other full pages as diamonds around it. The slots stay put so
  // the arrow keys always mean the same page: the first page ←, the third →,
  // the fourth ↑, the fifth ↓, and the second page takes the slot of the page
  // you are on (Journal: ← Day · → Future · ↑ Someday · ↓ Routines; Month
  // takes the empty one). Arrow keys work too (when you are not typing).
  import type { Page } from '../../core/modules';
  import Clock from '../home/Clock.svelte';
  import Diamond from '../../ui/Diamond.svelte';
  import Icon from '../../ui/Icon.svelte';

  let { pages, current, onpick, plain = false }: { pages: Page[]; current: string; onpick: (page: string) => void; plain?: boolean } = $props();

  const NAMES = $derived(Object.fromEntries(pages.map((p) => [p.id, p.name])));
  const ICONS = $derived(Object.fromEntries(pages.map((p) => [p.id, p.icon])));
  // The clock in the middle (Journal, decided 28 Nov): it opens the Timeline, and on the Timeline page it
  // opens Day. The four diamonds are the rest, in fixed places (← Day · → Future · ↑ Someday ·
  // ↓ Routines); Month takes the place of whichever of those is the clock or the page you're on.
  const centre = $derived(pages.length > 5 ? (current === pages[0].id ? pages[1].id : pages[0].id) : undefined);
  const slots = $derived.by(() => {
    const ids = pages.map((p) => p.id).filter((id) => pages.length <= 5 || id !== pages[0].id);
    const base: Record<'left' | 'right' | 'up' | 'down', string | undefined> = { left: ids[0], right: ids[2], up: ids[3], down: ids[4] };
    for (const key of Object.keys(base) as Array<keyof typeof base>) if (base[key] === current || base[key] === centre) base[key] = ids[1];
    return base;
  });

  function onkeydown(event: KeyboardEvent) {
    if (plain || event.altKey || event.ctrlKey || event.metaKey) return;
    const target = event.target as HTMLElement;
    if (target.closest('input, textarea, [contenteditable], [data-row]')) return;
    const key = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' }[event.key] as keyof typeof slots | undefined;
    if (!key || !slots[key]) return;
    event.preventDefault();
    onpick(slots[key]!);
  }
</script>

<svelte:window {onkeydown} />

<div class="compass" class:plain>
  <div class="clock" class:on={centre === current}><Clock onopen={centre && !plain ? () => onpick(centre) : undefined} title={centre ? NAMES[centre] : undefined} /></div>
  {#if !plain}
    {#each Object.entries(slots).filter(([, page]) => page) as [slot, page] (slot)}
      <div class="sat {slot}">
        <Diamond size={108} label={NAMES[page!]} title="{NAMES[page!]} ({ { left: '←', right: '→', up: '↑', down: '↓' }[slot] })" onclick={() => onpick(page!)}>
          <Icon name={ICONS[page!]} size={18} />
        </Diamond>
      </div>
    {/each}
  {/if}
</div>

<style>
  /* No frame line and no hint line (Chiesa 21 Nov): each diamond's tooltip names its arrow key, and ? lists them. */
  .compass { position: absolute; left: 0; top: 96px; width: 560px; height: 560px; }
  .clock { position: absolute; left: 160px; top: 135px; }
  .sat { position: absolute; }
  .sat.left { left: 41px; top: 201px; }
  .sat.right { left: 411px; top: 201px; }
  .sat.up { left: 226px; top: 21px; }
  .sat.down { left: 226px; top: 381px; }
</style>
