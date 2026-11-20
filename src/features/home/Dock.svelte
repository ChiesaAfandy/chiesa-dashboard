<script lang="ts">
  // The dock (decided 20 Nov, Figma page 4 "R3 · Dock and menu", option B):
  // Chiesa's staggered design. The diamonds sit up and down on one connecting
  // line, labels under them, Keycap edges, bold icons. Home unfolds the menu:
  // one diamond per module that is switched on (modules only: a module that joins
  // another's shelf, Focus → Tools, has no diamond of its own). A module shows its
  // pages on a shelf above it.
  //
  // Motion (docs/00-compass.md §6; research: CSS transitions so it can be
  // interrupted and reversed, transform and opacity only, 30 ms stagger, entering
  // from 0.9 scale, Reduce motion keeps only the fade):
  //   at rest the Home key wears a sky ring ("press me"); on open the ring pulls
  //   into the key while the diamonds unfold outward from Home; closing reverses it.
  // Home is a menu button (WAI-ARIA): aria-expanded, and opening from the keyboard
  // moves focus to the first module.
  import { tick } from 'svelte';
  import { loaded, pageCtx } from '../../boot.svelte';
  import { ui } from '../../state/ui.svelte';
  import Diamond from '../../ui/Diamond.svelte';
  import Icon from '../../ui/Icon.svelte';

  const entries = $derived(loaded.modules.filter((m) => !m.def.menu));
  const sideOf = (i: number) => entries[i].def.side ?? (i % 2 === 0 ? 'left' : 'right');
  const left = $derived(entries.filter((_, i) => sideOf(i) === 'left'));
  const right = $derived(entries.filter((_, i) => sideOf(i) === 'right'));
  /** A shelf: the entry's pages, then the pages of modules that join it. */
  const shelfOf = (id: string) => loaded.modules.filter((m) => m.def.id === id || m.def.menu === id).flatMap((m) => m.pages.filter((p) => !p.offShelf));
  const reminders = $derived(loaded.modules.flatMap((m) => m.dockReminders));
  const open = $derived(ui.menuOpen);

  // ── Layout: every item gets a place when the menu is open and one when it is closed.
  type Item = { key: string; kind: 'reminder' | 'module' | 'home' | 'search'; index?: number };
  const SMALL = 76; // a dock diamond, corner to corner
  const HOME = 120;
  const STEP = 92; // centre to centre between small ones
  const HOME_STEP = 104; // centre of Home to its neighbours
  const LIFT = { near: -14, far: -46 }; // the stagger: up and down along the line
  const openRow = $derived<Item[]>([
    ...reminders.map((_, i) => ({ key: `r${i}`, kind: 'reminder' as const, index: i })),
    ...left.map((m) => ({ key: m.def.id, kind: 'module' as const })),
    { key: 'home', kind: 'home' },
    ...right.map((m) => ({ key: m.def.id, kind: 'module' as const })),
    { key: 'search', kind: 'search' },
  ]);
  const homeAt = $derived(openRow.findIndex((i) => i.key === 'home'));
  function place(row: Item[], at: number) {
    const home = row.findIndex((i) => i.key === 'home');
    const d = at - home;
    if (d === 0) return { x: 0, y: 0 };
    const x = Math.sign(d) * (HOME_STEP + (Math.abs(d) - 1) * STEP);
    const y = Math.abs(d) % 2 === 1 ? LIFT.near : LIFT.far;
    return { x, y };
  }
  const closedRow = $derived(openRow.filter((i) => i.kind !== 'module'));
  const where = (item: Item) => {
    const o = place(openRow, openRow.indexOf(item));
    const c = item.kind === 'module' ? { x: 0, y: 0 } : place(closedRow, closedRow.indexOf(item));
    const shown = open ? o : { x: c.x, y: item.kind === 'module' || item.kind === 'home' ? 0 : -6 };
    return { ...shown, order: Math.abs(openRow.indexOf(item) - homeAt) };
  };
  // The connecting line, through the open places (drawn only while open).
  const span = $derived(Math.max(...openRow.map((_, i) => Math.abs(place(openRow, i).x))) + SMALL);
  // Through each diamond's centre: its place plus half its size (Home is bigger), the svg starts 20 px higher.
  const points = $derived(openRow.map((item, i) => { const p = place(openRow, i); return `${p.x + span},${p.y + (item.kind === 'home' ? HOME : SMALL) / 2 + 20}`; }).join(' '));
  const moduleOf = (id: string) => entries.find((m) => m.def.id === id)!;

  async function toggleMenu(event: MouseEvent) {
    ui.menuOpen = !ui.menuOpen;
    ui.shelf = null;
    // Opened from the keyboard (Enter/Space has no pointer position): focus the first module.
    if (ui.menuOpen && event.detail === 0) { await tick(); document.querySelector<HTMLButtonElement>('.dock .slot.module button')?.focus(); }
  }
  const openModule = (id: string) => (ui.shelf = ui.shelf === id ? null : id);
  const openPage = (module: string, page: string) => pageCtx.open(module, page);

  // The shelf rises 8 px and fades in (160 ms); reversible, as Svelte transitions are.
  function rise(_: Element) {
    return { duration: 160, css: (t: number) => `opacity: ${t}; transform: translate(-50%, ${(1 - t) * 8}px) scale(${0.96 + 0.04 * t})` };
  }
</script>

<nav class="dock" class:open aria-label="Dock" data-surface="menu shelf" style:--span="{span}px">
  <svg class="line" width={span * 2} height="160" aria-hidden="true"><polyline {points} /></svg>
  {#each openRow as item (item.key)}
    {@const p = where(item)}
    <div class="slot {item.kind}" style:--x="{p.x}px" style:--y="{p.y}px" style:--order={p.order} class:hidden={item.kind === 'module' && !open}
>
      {#if item.kind === 'reminder'}
        {@const Reminder = reminders[item.index ?? 0]}
        <Reminder ctx={pageCtx} />
      {:else if item.kind === 'home'}
        <span class="ring" aria-hidden="true"></span>
        <Diamond size={HOME} keycap tone={ui.alert && !open ? 'red' : 'sky'} label={open ? 'Close' : 'Home'} expanded={open} onclick={toggleMenu}>
          <Icon name={open ? 'close' : 'home'} size={24} weight={2} />
        </Diamond>
      {:else if item.kind === 'search'}
        <Diamond size={SMALL} keycap below label="Search" title="Search (Ctrl+K)" onclick={() => pageCtx.open('tools', 'search')}>
          <Icon name="search" size={20} weight={2} />
        </Diamond>
      {:else}
        {@const module = moduleOf(item.key)}
        {#if ui.shelf === module.def.id}
          <div class="shelf" data-hit transition:rise>
            {#each shelfOf(module.def.id) as page}
              <Diamond size={64} keycap below label={page.name} onclick={() => openPage(module.def.id, page.id)}>
                <Icon name={page.icon} size={18} weight={2} />
              </Diamond>
            {/each}
          </div>
        {/if}
        <Diamond size={SMALL} keycap below hit={open} tabindex={open ? 0 : -1} tone={ui.shelf === module.def.id ? 'sky' : 'glass'} label={module.def.name}
          onclick={() => openModule(module.def.id)}>
          <Icon name={module.def.icon} size={20} weight={2} />
        </Diamond>
      {/if}
    </div>
  {/each}
</nav>

<style>
  .dock {
    --ease: cubic-bezier(0.23, 1, 0.32, 1);
    position: absolute;
    left: 50%;
    bottom: 64px;
    width: 0;
    height: 120px;
  }
  .slot {
    position: absolute;
    left: 0;
    top: 0;
    transform: translate(calc(var(--x) - 50%), var(--y));
    transition: transform 180ms var(--ease), opacity 180ms var(--ease), visibility 0s;
    transition-delay: calc(var(--order) * 30ms);
  }
  .slot.home { z-index: 2; }
  /* Closed: the modules fold back into Home, slightly smaller, and stop being clickable once hidden. */
  .slot.module.hidden {
    opacity: 0;
    transform: translate(-50%, 0) scale(0.9);
    pointer-events: none;
    visibility: hidden;
    transition: transform 160ms var(--ease), opacity 120ms var(--ease), visibility 0s linear 160ms;
    transition-delay: 0s, 0s, 160ms;
  }
  .slot :global(.label.under) { top: calc(100% - 6px); }
  .slot.module :global(.sky .label.under), .slot.module :global(.diamond.sky) :global(.under) { color: var(--accent-sky-deep); font-weight: 700; }

  .line {
    position: absolute;
    left: calc(-1 * var(--span));
    top: -20px;
    overflow: visible;
    opacity: 0;
    transition: opacity 160ms var(--ease);
    pointer-events: none;
  }
  .line polyline { fill: none; stroke: color-mix(in srgb, var(--action) 25%, transparent); stroke-width: 2; }
  .open .line { opacity: 1; transition-delay: 60ms; }

  /* The Home ring: at rest it says "press me"; on open it pulls into the key. */
  .ring {
    position: absolute;
    inset: 7.5px; /* a square of 105 turned 45°: 148 corner to corner, 14 px around the key */
    transform: translateY(2px) rotate(45deg);
    border: 1.5px solid color-mix(in srgb, var(--action) 55%, transparent);
    border-radius: 14px;
    pointer-events: none;
    transition: transform 160ms var(--ease), opacity 160ms var(--ease);
  }
  .open .ring { opacity: 0; transform: translateY(2px) rotate(45deg) scale(0.6); }
  .slot.home:hover .ring { transform: translateY(2px) rotate(45deg) scale(0.96); }

  .shelf {
    position: absolute;
    left: 50%;
    bottom: calc(100% + 30px);
    transform: translateX(-50%);
    display: flex;
    gap: 20px;
    padding: 12px 22px 28px;
    background: color-mix(in srgb, var(--surface-card) 94%, transparent);
    border: 1px solid var(--line-soft);
    border-radius: var(--radius-glass);
    box-shadow: var(--shadow-panel);
  }
  .shelf::after { content: ''; position: absolute; left: 50%; bottom: -7px; width: 14px; height: 14px; transform: translateX(-50%) rotate(45deg); background: inherit; border-right: 1px solid var(--line-soft); border-bottom: 1px solid var(--line-soft); }

  @media (prefers-reduced-motion: reduce) {
    .slot, .slot.module.hidden { transition-property: opacity, visibility; }
  }
  :global(:root.reduce-motion) .slot, :global(:root.reduce-motion) .slot.module.hidden { transition-property: opacity, visibility; }
</style>
