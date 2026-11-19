<script lang="ts">
  // The dock. Home unfolds it into the menu: one diamond per module that is
  // switched on. Clicking a module shows its pages on a shelf above it.
  import { loaded, pageCtx } from '../../boot.svelte';
  import { ui } from '../../state/ui.svelte';
  import Diamond from '../../ui/Diamond.svelte';
  import Icon from '../../ui/Icon.svelte';

  // Modules sit left and right of Home, in turn, like the staggered menu in the
  // design, unless a module asks for a side (Tools: right, next to Search).
  // A module that joins another's shelf (Focus → Tools) has no diamond of its own.
  const entries = $derived(loaded.modules.filter((m) => !m.def.menu));
  const sideOf = (i: number) => entries[i].def.side ?? (i % 2 === 0 ? 'left' : 'right');
  const left = $derived(entries.filter((_, i) => sideOf(i) === 'left'));
  const right = $derived(entries.filter((_, i) => sideOf(i) === 'right'));
  /** A shelf: the entry's pages, then the pages of modules that join it. */
  const shelfOf = (id: string) => loaded.modules.filter((m) => m.def.id === id || m.def.menu === id).flatMap((m) => m.pages);
  // The reminder diamond left of Home comes from a module (the Journal's evening rituals).
  const reminders = $derived(loaded.modules.flatMap((m) => m.dockReminders));

  function toggleMenu() {
    ui.menuOpen = !ui.menuOpen;
    ui.shelf = null;
  }

  function openModule(id: string) {
    ui.shelf = ui.shelf === id ? null : id;
  }

  const openPage = (module: string, page: string) => pageCtx.open(module, page);
</script>

{#snippet moduleDiamond(module: (typeof loaded.modules)[number], lift: number)}
  <div class="slot" style:--lift="{lift}px">
    {#if ui.shelf === module.def.id}
      <div class="shelf" data-hit>
        {#each shelfOf(module.def.id) as page}
          <Diamond size={62} label={page.name} onclick={() => openPage(module.def.id, page.id)}>
            <Icon name={page.icon} size={16} />
          </Diamond>
        {/each}
      </div>
    {/if}
    <Diamond size={76} tone={ui.shelf === module.def.id ? 'sky' : 'glass'} label={module.def.name}
      onclick={() => openModule(module.def.id)}>
      <Icon name={module.def.icon} size={18} />
    </Diamond>
  </div>
{/snippet}

<nav class="dock" aria-label="Dock">
  {#each reminders as Reminder}
    <div class="slot" style:--lift="-6px"><Reminder ctx={pageCtx} /></div>
  {/each}

  {#if ui.menuOpen}
    {#each left as module}{@render moduleDiamond(module, 6)}{/each}
  {/if}

  <Diamond size={120} tone={ui.menuOpen ? 'ink' : ui.alert ? 'red' : 'sky'} label={ui.menuOpen ? 'Close' : 'Home'} onclick={toggleMenu}>
    <Icon name={ui.menuOpen ? 'close' : 'home'} size={24} />
  </Diamond>

  {#if ui.menuOpen}
    {#each right as module}{@render moduleDiamond(module, 6)}{/each}
  {/if}

  <div class="slot" style:--lift="-6px">
    <Diamond size={76} label="Search" title="Search (Ctrl+K)" onclick={() => pageCtx.open('tools', 'search')}>
      <Icon name="search" size={18} />
    </Diamond>
  </div>
</nav>
<p class="hint label-s">Home opens the menu · + adds a line · Esc closes</p>

<style>
  .dock {
    position: absolute;
    left: 50%;
    bottom: 64px;
    transform: translateX(-50%);
    display: flex;
    align-items: center;
    gap: 2px;
  }
  .slot { position: relative; transform: translateY(var(--lift)); animation: pop var(--motion-base) ease-out; }
  .shelf {
    position: absolute;
    left: 50%;
    bottom: calc(100% + 14px);
    transform: translateX(-50%);
    display: flex;
    gap: 14px;
    padding: 12px 20px;
    background: rgb(255 255 255 / 0.92);
    border: 1px solid var(--line-soft);
    border-radius: var(--radius-glass);
    box-shadow: var(--shadow-panel);
    animation: pop var(--motion-base) ease-out;
  }
  .hint {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 24px;
    margin: 0;
    text-align: center;
    color: var(--ink-secondary);
    pointer-events: none;
  }
  @keyframes pop { from { opacity: 0; scale: 0.9; } }
</style>
