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
  // moves focus to the first module. In Compact (2 Dec, core/rules/view.ts) Home stands
  // alone and smaller but keeps its menu (Chiesa 22.44–49: Compact is the place to read the
  // journal and calendar fully): a page on a shelf opens as its full page, and closing it comes
  // back to Compact. Only the small clock and the Full key bring Full back.
  import { tick } from 'svelte';
  import { pageCtx } from '../shell/context.svelte';
  import { openFullPage } from '../shell/navigate.svelte';
  import { loaded } from '../../state/modules.svelte';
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
  const compact = $derived(ui.view === 'compact');
  const open = $derived(ui.menuOpen);
  // One alert, one place: the key that knows what's late turns red (the Journal's reminder).
  // Home turns red only when nothing on the dock shows the alert itself.
  const homeRed = $derived(ui.alert && !open && (compact || reminders.length === 0));

  // ── Layout (measured from Figma "R3 · Dock and menu", option B, at 1:1).
  // Every item has a centre (x, cy) relative to Home's centre, open and closed.
  // The row zigzags: going right the first one is high, going left the first one is low,
  // then they alternate. Spacing keeps the same "diamond distance" (|dx| + |dy|) between
  // neighbours, so a low one sits further out and nothing ever touches.
  type Item = { key: string; kind: 'reminder' | 'module' | 'home' | 'search'; index?: number };
  const SMALL = 60; // a dock key, corner to corner
  const HOME = 104;
  const COMPACT_HOME = 76;
  const SHELF_KEY = 46;
  const LOW = -12; // centre heights, relative to Home's centre
  const HIGH = -46;
  const FROM_HOME = 170; // |dx| + |dy| from Home to its neighbours
  const BETWEEN = 136; // |dx| + |dy| between two small keys
  const CLOSED_GAP = 30; // closed: from Home's side corner to a neighbour's corner
  const openRow = $derived<Item[]>([
    ...reminders.map((_, i) => ({ key: `r${i}`, kind: 'reminder' as const, index: i })),
    ...left.map((m) => ({ key: m.def.id, kind: 'module' as const })),
    { key: 'home', kind: 'home' },
    ...right.map((m) => ({ key: m.def.id, kind: 'module' as const })),
    { key: 'search', kind: 'search' },
  ]);
  const homeAt = $derived(openRow.findIndex((i) => i.key === 'home'));
  function place(row: Item[], at: number) {
    const d = at - row.findIndex((i) => i.key === 'home');
    let x = 0, cy = 0;
    for (let k = 1; k <= Math.abs(d); k++) {
      const high = (k % 2 === 1) !== (d < 0);
      const next = high ? HIGH : LOW;
      x += (k === 1 ? FROM_HOME : BETWEEN) - Math.abs(next - cy);
      cy = next;
    }
    return { x: Math.sign(d) * x, cy };
  }
  const closedRow = $derived(openRow.filter((i) => i.kind !== 'module'));
  const where = (item: Item) => {
    const o = place(openRow, openRow.indexOf(item));
    // Closed: the keys left beside Home sit on Home's centre line, one key-gap from its corners.
    const k = closedRow.indexOf(item) - closedRow.findIndex((i) => i.key === 'home');
    const c = item.kind === 'module' ? { x: 0, cy: 0 }
      : { x: Math.sign(k) * (HOME / 2 + CLOSED_GAP + SMALL / 2 + (Math.abs(k) - 1) * (SMALL + CLOSED_GAP)), cy: 0 };
    const at = open ? o : c;
    return { ...at, lift: o.cy - HIGH, order: Math.abs(openRow.indexOf(item) - homeAt) };
  };
  // The connecting line, through every centre (drawn only while open).
  const span = $derived(Math.max(...openRow.map((_, i) => Math.abs(place(openRow, i).x))) + SMALL);
  const points = $derived(openRow.map((_, i) => { const p = place(openRow, i); return `${p.x + span},${p.cy + 80}`; }).join(' '));
  const moduleOf = (id: string) => entries.find((m) => m.def.id === id)!;

  async function toggleMenu(event: MouseEvent) {
    ui.menuOpen = !ui.menuOpen;
    ui.shelf = null;
    // Opened from the keyboard (Enter/Space has no pointer position): focus the first module.
    if (ui.menuOpen && event.detail === 0) { await tick(); document.querySelector<HTMLButtonElement>('.dock .slot.module button')?.focus(); }
  }
  const openModule = (id: string) => (ui.shelf = ui.shelf === id ? null : id);
  const openPage = (module: string, page: string) => (compact && openFullPage(module, page)) || pageCtx.open(module, page);

  // The shelf rises 8 px and fades in (160 ms); reversible, as Svelte transitions are.
  function rise(_: Element) {
    return { duration: 160, css: (t: number) => `opacity: ${t}; transform: translate(-50%, ${(1 - t) * 8}px) scale(${0.96 + 0.04 * t})` };
  }
</script>

<nav class="dock" class:open class:compact aria-label="Dock" data-surface="menu shelf" style:--span="{span}px">
  <svg class="line" width={span * 2} height="160" aria-hidden="true"><polyline {points} /></svg>
  {#each openRow as item (item.key)}
    {@const p = where(item)}
    <div class="slot {item.kind}" style:--x="{p.x}px" style:--cy="{p.cy}px" style:--lift="{p.lift}px" style:--order={p.order} class:hidden={item.kind !== 'home' && !open && (item.kind === 'module' || compact)}
>
      {#if item.kind === 'reminder'}
        {@const Reminder = reminders[item.index ?? 0]}
        <Reminder ctx={pageCtx} />
      {:else if item.kind === 'home'}
        <span class="ring" class:red={homeRed} aria-hidden="true"></span>
        <Diamond size={compact ? COMPACT_HOME : HOME} keycap tone={homeRed ? 'red' : 'sky'} label={open ? 'Close' : 'Home'} expanded={open} onclick={toggleMenu}>
          <Icon name={open ? 'close' : 'home'} size={compact ? 18 : 22} weight="bold" />
        </Diamond>
      {:else if item.kind === 'search'}
        <Diamond size={SMALL} keycap below label="Search" title="Search (Ctrl+K)" onclick={() => pageCtx.open('tools', 'search')}>
          <Icon name="search" size={18} weight="bold" />
        </Diamond>
      {:else}
        {@const module = moduleOf(item.key)}
        {#if ui.shelf === module.def.id}
          <div class="shelf" data-hit transition:rise>
            {#each shelfOf(module.def.id) as page}
              <Diamond size={SHELF_KEY} keycap below label={page.name} onclick={() => openPage(module.def.id, page.id)}>
                <Icon name={page.icon} size={15} weight="bold" />
              </Diamond>
            {/each}
          </div>
        {/if}
        <Diamond size={SMALL} keycap below hit={open} tabindex={open ? 0 : -1} tone={ui.shelf === module.def.id ? 'sky' : 'glass'} label={module.def.name}
          onclick={() => openModule(module.def.id)}>
          <Icon name={module.def.icon} size={18} weight="bold" />
        </Diamond>
      {/if}
    </div>
  {/each}
</nav>

<style>
  /* The dock's origin is Home's centre; every slot is placed by its centre. */
  .dock {
    --ease: cubic-bezier(0.23, 1, 0.32, 1);
    position: absolute;
    left: 50%;
    bottom: 124px; /* Home's centre (Figma: its bottom corner 72 px above the screen edge) */
    width: 0;
    height: 0;
  }
  .slot {
    position: absolute;
    left: 0;
    top: 0;
    transform: translate(calc(var(--x) - 50%), calc(var(--cy) - 50%));
    transition: transform 180ms var(--ease), opacity 180ms var(--ease), visibility 0s;
    transition-delay: calc(var(--order) * 30ms);
  }
  .slot.home { z-index: 2; }
  /* Compact: Home alone, smaller and lower (its bottom corner 24 px above the edge). */
  .dock.compact { bottom: 68px; }
  .dock.compact .ring { inset: 2.85px; }
  .slot > :global(button) { display: block; }
  /* Closed: the modules fold back into Home, slightly smaller, and stop being clickable once hidden. */
  /* Compact: the reminder key and Search fold into Home with the modules (they come back with the menu). */
  .slot.hidden {
    opacity: 0;
    transform: translate(-50%, -50%) scale(0.9);
    pointer-events: none;
    visibility: hidden;
    transition: transform 160ms var(--ease), opacity 120ms var(--ease), visibility 0s linear 160ms;
    transition-delay: 0s, 0s, 160ms;
  }

  .line {
    position: absolute;
    left: calc(-1 * var(--span));
    top: -80px;
    overflow: visible;
    opacity: 0;
    transition: opacity 160ms var(--ease);
    pointer-events: none;
  }
  .line polyline { fill: none; stroke: color-mix(in srgb, var(--action) 25%, transparent); stroke-width: 2; }
  .open .line { opacity: 1; transition-delay: 60ms; }

  /* The Home ring (136 corner to corner around the 104 key, centred on face + edge): at rest it
     says "press me"; on open it pulls into the key. */
  .ring {
    position: absolute;
    inset: 3.9px;
    transform: translateY(2px) rotate(45deg);
    border: 1.5px solid color-mix(in srgb, var(--action) 55%, transparent);
    border-radius: 2px;
    pointer-events: none;
    transition: transform 160ms var(--ease), opacity 160ms var(--ease);
  }
  .ring.red { border-color: color-mix(in srgb, var(--attention) 55%, transparent); }
  .open .ring { opacity: 0; transform: translateY(2px) rotate(45deg) scale(0.6); }
  .slot.home:hover .ring { transform: translateY(2px) rotate(45deg) scale(0.96); }

  /* The shelf: its bottom is 22 px above the highest key, whichever key opened it. */
  .shelf {
    position: absolute;
    left: 50%;
    bottom: calc(100% + 28px + var(--lift));
    transform: translateX(-50%);
    display: flex;
    gap: 34px;
    padding: 17px 19px 37px;
    background: var(--surface-card);
    border-radius: var(--radius-glass);
    box-shadow: var(--shadow-card);
    --label-gap: 2px;
  }
  .shelf :global(.label.under) { font-size: 12px; }
  .shelf::after { content: ''; position: absolute; left: 50%; bottom: -9px; width: 16px; height: 9px; transform: translateX(-50%); background: inherit; clip-path: polygon(0 0, 100% 0, 50% 100%); }

  @media (prefers-reduced-motion: reduce) {
    .slot, .slot.hidden { transition-property: opacity, visibility; }
  }
  :global(:root.reduce-motion) .slot, :global(:root.reduce-motion) .slot.hidden { transition-property: opacity, visibility; }
</style>
